/**
 * @jest-environment node
 *
 * api.ts 单元测试
 * - 所有 Supabase CRUD 函数经 supabase.from(...) 链路
 * - 通过 mock supabase client 验证：调用的 table / 过滤条件 / 返回数据
 * - 覆盖：Tasks, Records, UrgentNotes, Babies, Vaccines, Prep, WellChild
 */

/* eslint-disable @typescript-eslint/no-require-imports -- jest.mock 必须先于被测模块加载，只能用 require */
// mock 基础设施类型（避免 any，保留链式 builder 的灵活形状）
type MockArg = unknown;
interface MockCall { method: string; args: MockArg[] }
interface TableResponse { data: unknown; error: Error | null }
interface MockBuilder {
  _calls: MockCall[];
  _resolveData: unknown;
  _resolveError: Error | null;
  _resolved: TableResponse;
  select: jest.Mock;
  insert: jest.Mock;
  update: jest.Mock;
  upsert: jest.Mock;
  delete: jest.Mock;
  eq: jest.Mock;
  in: jest.Mock;
  maybeSingle: jest.Mock;
  single: jest.Mock;
  order: jest.Mock;
  then: (onFulfilled: (value: TableResponse) => unknown) => Promise<unknown>;
}
interface MockTableEntry { table: string; builder: MockBuilder }

function err(message: string): Error { return new Error(message); }
function argRecord(arg: MockArg): Record<string, unknown> { return arg as Record<string, unknown>; }
function callFor(builder: MockBuilder, method: string): MockCall {
  const call = builder._calls.find(c => c.method === method);
  if (!call) throw new Error(`no ${method} call recorded`);
  return call;
}

// Mock supabase 模块，必须在 import 之前
jest.mock('../supabase', () => {
  // 链式 query builder：每个方法返回 this，builder 本身是 thenable，
  // await builder.select(...).eq(...) 时 resolve 为 { data, error }
  const makeBuilder = (resolveData: unknown, resolveError: Error | null = null) => {
    const calls: MockCall[] = [];
    const builder: MockBuilder = {
      _calls: calls,
      _resolveData: resolveData,
      _resolveError: resolveError,
      _resolved: { data: resolveData, error: resolveError },
      select: jest.fn((...args: unknown[]) => { calls.push({ method: 'select', args }); return builder; }),
      insert: jest.fn((...args: unknown[]) => { calls.push({ method: 'insert', args }); return builder; }),
      update: jest.fn((...args: unknown[]) => { calls.push({ method: 'update', args }); return builder; }),
      upsert: jest.fn((...args: unknown[]) => { calls.push({ method: 'upsert', args }); return builder; }),
      delete: jest.fn((...args: unknown[]) => { calls.push({ method: 'delete', args }); return builder; }),
      eq: jest.fn((...args: unknown[]) => { calls.push({ method: 'eq', args }); return builder; }),
      in: jest.fn((...args: unknown[]) => { calls.push({ method: 'in', args }); return builder; }),
      maybeSingle: jest.fn(() => { calls.push({ method: 'maybeSingle', args: [] }); return builder; }),
      single: jest.fn(() => { calls.push({ method: 'single', args: [] }); return builder; }),
      order: jest.fn((...args: unknown[]) => { calls.push({ method: 'order', args }); return builder; }),
      // thenable: await builder => { data, error }
      then: (onFulfilled: (value: TableResponse) => unknown) => Promise.resolve({ data: resolveData, error: resolveError }).then(onFulfilled),
    };
    return builder;
  };

  // lastBuilders 记录最后一次 from() 调用返回的 builder（用于测试断言）
  const lastBuilders: MockTableEntry[] = [];
  // tableResponses 是 FIFO 队列，处理同一张表被调用多次的场景
  const tableResponses = new Map<string, TableResponse[]>();

  const supabase = {
    from: jest.fn((table: string) => {
      const queue = tableResponses.get(table);
      const next = queue && queue.length > 0 ? queue.shift()! : { data: null, error: null };
      const builder = makeBuilder(next.data, next.error);
      lastBuilders.push({ table, builder });
      return builder;
    }),
    // 设置表的响应（每次 from 都返回相同响应；如果想区分多次调用，用 __pushTableResponse）
    __setTableResponse: (table: string, data: unknown, error: Error | null = null) => {
      tableResponses.set(table, [{ data, error }]);
    },
    // 推入多个响应（用于同一表多次 from 调用）
    __pushTableResponse: (table: string, data: unknown, error: Error | null = null) => {
      const queue = tableResponses.get(table) || [];
      queue.push({ data, error });
      tableResponses.set(table, queue);
    },
    __getLastBuilder: (table?: string) => {
      if (table) {
        return [...lastBuilders].reverse().find(b => b.table === table)?.builder;
      }
      return lastBuilders[lastBuilders.length - 1]?.builder;
    },
    __getLastBuilderForTable: (table: string) => {
      return [...lastBuilders].reverse().find(b => b.table === table)?.builder;
    },
    __getFirstBuilderForTable: (table: string) => {
      return lastBuilders.find(b => b.table === table)?.builder;
    },
    __getAllBuildersForTable: (table: string) => {
      return lastBuilders.filter(b => b.table === table).map(b => b.builder);
    },
    __reset: () => {
      tableResponses.clear();
      lastBuilders.length = 0;
      (supabase.from as jest.Mock).mockClear();
    },
  };

  return { supabase };
});

// 在 mock 之后加载被测模块（require 保证 jest.mock 先于模块执行）
const { supabase } = require('../supabase') as typeof import('../supabase');
const api: typeof import('../api') = require('../api');

const mockSupabase = supabase as unknown as {
  from: jest.Mock;
  __setTableResponse: (table: string, data: unknown, error?: Error | null) => void;
  __pushTableResponse: (table: string, data: unknown, error?: Error | null) => void;
  __getLastBuilderForTable: (table: string) => MockBuilder;
  __getFirstBuilderForTable: (table: string) => MockBuilder;
  __getAllBuildersForTable: (table: string) => MockBuilder[];
  __reset: () => void;
};

beforeEach(() => {
  mockSupabase.__reset();
});

// ============================================================
// Tasks
// ============================================================
describe('getTasks', () => {
  it('查询 tasks 表，按 user_id / baby_id 过滤并按 created_at 倒序', async () => {
    const fakeTasks = [{ id: 't1', title: 'A' }];
    mockSupabase.__setTableResponse("tasks", fakeTasks);
    const result = await api.getTasks('u1', 'b1');
    const builder = mockSupabase.__getLastBuilderForTable("tasks");

    expect(mockSupabase.from).toHaveBeenCalledWith('tasks');
    const calls = builder._calls;
    expect(calls.some((c: MockCall) => c.method === 'select')).toBe(true);
    expect(calls.find((c: MockCall) => c.method === 'eq' && c.args[0] === 'user_id' && c.args[1] === 'u1')).toBeTruthy();
    expect(calls.find((c: MockCall) => c.method === 'eq' && c.args[0] === 'baby_id' && c.args[1] === 'b1')).toBeTruthy();
    expect(calls.find((c: MockCall) => c.method === 'order' && c.args[0] === 'created_at' && argRecord(c.args[1]).ascending === false)).toBeTruthy();
    expect(result).toEqual(fakeTasks);
  });

  it('数据为 null 时返回空数组', async () => {
    mockSupabase.__setTableResponse('tasks', null);
    const result = await api.getTasks('u1', 'b1');
    expect(result).toEqual([]);
  });

  it('supabase 抛错时向上抛', async () => {
    mockSupabase.__setTableResponse('tasks', null, err('fail'));
    await expect(api.getTasks('u1', 'b1')).rejects.toEqual(err('fail'));
  });
});

describe('createTask', () => {
  it('insert 后调用 .single() 取出单条', async () => {
    const created = { id: 't1', title: 'new' };
    mockSupabase.__setTableResponse("tasks", created);
    const result = await api.createTask({ user_id: 'u1', title: 'new' });
    const builder = mockSupabase.__getLastBuilderForTable("tasks");

    expect(mockSupabase.from).toHaveBeenCalledWith('tasks');
    const calls = builder._calls;
    expect(calls.find((c: MockCall) => c.method === 'insert' && argRecord(c.args[0]).title === 'new')).toBeTruthy();
    expect(calls.find((c: MockCall) => c.method === 'select')).toBeTruthy();
    expect(calls.find((c: MockCall) => c.method === 'single')).toBeTruthy();
    expect(result).toEqual(created);
  });
});

describe('updateTask / deleteTask / toggleTaskComplete', () => {
  it('updateTask 使用 update + eq(id) + single', async () => {
    mockSupabase.__setTableResponse("tasks", { id: 't1' });
    await api.updateTask('t1', { is_completed: true });
    const builder = mockSupabase.__getLastBuilderForTable("tasks");

    const calls = builder._calls;
    expect(calls.find((c: MockCall) => c.method === 'update' && argRecord(c.args[0]).is_completed === true)).toBeTruthy();
    expect(calls.find((c: MockCall) => c.method === 'eq' && c.args[0] === 'id' && c.args[1] === 't1')).toBeTruthy();
  });

  it('deleteTask 使用 delete + eq(id)', async () => {
    mockSupabase.__setTableResponse("tasks", null);
    await api.deleteTask('t1');
    const builder = mockSupabase.__getLastBuilderForTable("tasks");

    const calls = builder._calls;
    expect(calls.find((c: MockCall) => c.method === 'delete')).toBeTruthy();
    expect(calls.find((c: MockCall) => c.method === 'eq' && c.args[0] === 'id' && c.args[1] === 't1')).toBeTruthy();
  });

  it('toggleTaskComplete(true) 设置 completed_at 为 ISO 字符串', async () => {
    mockSupabase.__setTableResponse("tasks", null);
    await api.toggleTaskComplete('t1', true);
    const builder = mockSupabase.__getLastBuilderForTable("tasks");

    const updateCall = callFor(builder, 'update');
    expect(updateCall).toBeTruthy();
    expect(argRecord(updateCall.args[0]).is_completed).toBe(true);
    expect(typeof argRecord(updateCall.args[0]).completed_at).toBe('string');
    // ISO 字符串长度约为 24
    expect(String(argRecord(updateCall.args[0]).completed_at).length).toBeGreaterThan(20);
  });

  it('toggleTaskComplete(false) 将 completed_at 设为 null', async () => {
    mockSupabase.__setTableResponse("tasks", null);
    await api.toggleTaskComplete('t1', false);
    const builder = mockSupabase.__getLastBuilderForTable("tasks");

    const updateCall = callFor(builder, 'update');
    expect(argRecord(updateCall.args[0]).is_completed).toBe(false);
    expect(argRecord(updateCall.args[0]).completed_at).toBeNull();
  });
});

// ============================================================
// Records
// ============================================================
describe('Records CRUD', () => {
  it('getRecords 查 records 表 + user_id / baby_id 过滤', async () => {
    const fake = [{ id: 'r1' }];
    mockSupabase.__setTableResponse("records", fake);
    const result = await api.getRecords('u1', 'b1');
    const builder = mockSupabase.__getLastBuilderForTable("records");

    expect(mockSupabase.from).toHaveBeenCalledWith('records');
    const calls = builder._calls;
    expect(calls.find((c: MockCall) => c.method === 'eq' && c.args[0] === 'user_id' && c.args[1] === 'u1')).toBeTruthy();
    expect(calls.find((c: MockCall) => c.method === 'eq' && c.args[0] === 'baby_id' && c.args[1] === 'b1')).toBeTruthy();
    expect(result).toEqual(fake);
  });

  it('createRecord 写入 + 返回', async () => {
    const created = { id: 'r1', content: 'hi' };
    mockSupabase.__setTableResponse('records', created);
    const result = await api.createRecord({ user_id: 'u1', content: 'hi' });
    expect(result).toEqual(created);
  });

  it('deleteRecord 删除指定 id', async () => {
    mockSupabase.__setTableResponse("records", null);
    await api.deleteRecord('r1');
    const builder = mockSupabase.__getLastBuilderForTable("records");
    expect(builder._calls.find((c: MockCall) => c.method === 'delete')).toBeTruthy();
    expect(builder._calls.find((c: MockCall) => c.method === 'eq' && c.args[1] === 'r1')).toBeTruthy();
  });
});

// ============================================================
// ============================================================
describe('UrgentNotes CRUD', () => {
  it('getUrgentNotes 过滤 is_active = true', async () => {
    mockSupabase.__setTableResponse("urgent_notes", []);
    await api.getUrgentNotes('u1');
    const builder = mockSupabase.__getLastBuilderForTable("urgent_notes");
    const calls = builder._calls;
    expect(calls.find((c: MockCall) => c.method === 'eq' && c.args[0] === 'user_id' && c.args[1] === 'u1')).toBeTruthy();
    expect(calls.find((c: MockCall) => c.method === 'eq' && c.args[0] === 'is_active' && c.args[1] === true)).toBeTruthy();
  });

  it('dismissUrgentNote 设为 is_active=false + dismissed_at 为 ISO', async () => {
    mockSupabase.__setTableResponse("urgent_notes", null);
    await api.dismissUrgentNote('n1');
    const builder = mockSupabase.__getLastBuilderForTable("urgent_notes");
    const update = callFor(builder, 'update');
    expect(argRecord(update.args[0]).is_active).toBe(false);
    expect(typeof argRecord(update.args[0]).dismissed_at).toBe('string');
  });
});

// ============================================================
// Babies
// ============================================================
describe('getBabies / createBaby / updateBaby / archiveBaby / unarchiveBaby / reorderBabies', () => {
  it('getBabies 默认排除已归档', async () => {
    mockSupabase.__setTableResponse("babies", []);
    await api.getBabies('u1');
    const builder = mockSupabase.__getLastBuilderForTable("babies");
    const calls = builder._calls;
    expect(calls.find((c: MockCall) => c.method === 'eq' && c.args[0] === 'is_archived' && c.args[1] === false)).toBeTruthy();
  });

  it('getBabies({ includeArchived: true }) 不过滤归档', async () => {
    mockSupabase.__setTableResponse("babies", []);
    await api.getBabies('u1', { includeArchived: true });
    const builder = mockSupabase.__getLastBuilderForTable("babies");
    const calls = builder._calls;
    expect(calls.find((c: MockCall) => c.method === 'eq' && c.args[0] === 'is_archived')).toBeUndefined();
  });

  it('createBaby 默认填充 is_active/is_archived/sort_order', async () => {
    mockSupabase.__setTableResponse("babies", { id: 'baby1' });
    await api.createBaby({ user_id: 'u1', name: '小宝' });
    const builder = mockSupabase.__getLastBuilderForTable("babies");
    const insert = callFor(builder, 'insert');
    expect(argRecord(insert.args[0]).is_active).toBe(true);
    expect(argRecord(insert.args[0]).is_archived).toBe(false);
    expect(argRecord(insert.args[0]).sort_order).toBe(0);
  });

  it('updateBaby 自动设置 updated_at', async () => {
    mockSupabase.__setTableResponse("babies", { id: 'b1' });
    await api.updateBaby('b1', { name: '新名' });
    const builder = mockSupabase.__getLastBuilderForTable("babies");
    const update = callFor(builder, 'update');
    expect(typeof argRecord(update.args[0]).updated_at).toBe('string');
  });

  it('archiveBaby 设置 is_archived=true, is_active=false', async () => {
    mockSupabase.__setTableResponse("babies", { id: 'b1' });
    await api.archiveBaby('b1');
    const builder = mockSupabase.__getLastBuilderForTable("babies");
    const update = callFor(builder, 'update');
    expect(argRecord(update.args[0]).is_archived).toBe(true);
    expect(argRecord(update.args[0]).is_active).toBe(false);
  });

  it('unarchiveBaby 设置 is_archived=false, is_active=true', async () => {
    mockSupabase.__setTableResponse("babies", { id: 'b1' });
    await api.unarchiveBaby('b1');
    const builder = mockSupabase.__getLastBuilderForTable("babies");
    const update = callFor(builder, 'update');
    expect(argRecord(update.args[0]).is_archived).toBe(false);
    expect(argRecord(update.args[0]).is_active).toBe(true);
  });

  it('reorderBabies 按 index 设置 sort_order', async () => {
    // 该函数多次调用 supabase.from('babies').update(...)
    mockSupabase.__setTableResponse('babies', null);
    await api.reorderBabies('u1', ['b1', 'b2', 'b3']);
    // 调用了 3 次 from('babies')
    const fromCalls = mockSupabase.from.mock.calls.filter(
      (c: unknown[]) => c[0] === 'babies'
    );
    expect(fromCalls.length).toBe(3);
  });
});

// ============================================================
// 静态内容：代码单源，不再访问 Supabase
// ============================================================
describe('static content APIs', () => {
  it('getVaccines 返回完整疫苗与剂次，不查 DB', async () => {
    const result = await api.getVaccines();

    expect(mockSupabase.from).not.toHaveBeenCalled();
    expect(result).toHaveLength(17);
    expect(result[0].name).toBe('乙肝疫苗');
    expect(result[0].doses).toHaveLength(3);
    expect(result.every(v => v.doses.every(d => d.vaccine_id === v.id))).toBe(true);
  });

  it('getPresetItems 按 period 筛选并排序，不查 DB', async () => {
    const result = await api.getPresetItems('third');

    expect(mockSupabase.from).not.toHaveBeenCalled();
    expect(result.length).toBeGreaterThan(0);
    expect(result.every(item => item.period === 'third')).toBe(true);
    expect(result.map(item => item.sort_order)).toEqual(
      [...result.map(item => item.sort_order)].sort((a, b) => a - b)
    );
  });

  it('getPresetItemsByPeriods 只返回指定阶段，不查 DB', async () => {
    const result = await api.getPresetItemsByPeriods(['first', 'second']);

    expect(mockSupabase.from).not.toHaveBeenCalled();
    expect(result.length).toBeGreaterThan(0);
    expect(result.every(item => ['first', 'second'].includes(item.period))).toBe(true);
  });

  it('getPsychologicalSupport 只返回已发布内容，不查 DB', async () => {
    const result = await api.getPsychologicalSupport('first');

    expect(mockSupabase.from).not.toHaveBeenCalled();
    expect(result.length).toBeGreaterThan(0);
    expect(result.every(item => item.is_published && item.period === 'first')).toBe(true);
  });

  it('getPsychologicalSupportByPeriods 只返回指定阶段，不查 DB', async () => {
    const result = await api.getPsychologicalSupportByPeriods(['third', 'postpartum']);

    expect(mockSupabase.from).not.toHaveBeenCalled();
    expect(result.length).toBeGreaterThan(0);
    expect(result.every(item => ['third', 'postpartum'].includes(item.period))).toBe(true);
  });

  it('getFoodSafety 返回完整食物安全清单，不查 DB', async () => {
    const result = await api.getFoodSafety();

    expect(mockSupabase.from).not.toHaveBeenCalled();
    expect(result).toHaveLength(165);
    expect(result.map(item => item.sort_order)).toEqual(
      [...result.map(item => item.sort_order)].sort((a, b) => a - b)
    );
  });

  it('getWellChildVisits / getAllCheckupItems 返回完整儿保参考数据，不查 DB', async () => {
    const [visits, items] = await Promise.all([
      api.getWellChildVisits(),
      api.getAllCheckupItems(),
    ]);

    expect(mockSupabase.from).not.toHaveBeenCalled();
    expect(visits).toHaveLength(13);
    expect(items).toHaveLength(117);
    const visitIds = new Set(visits.map(v => v.id));
    expect(items.every(item => visitIds.has(item.visit_id))).toBe(true);
  });
});

// ============================================================
// 用户数据 API：仍走 Supabase
// ============================================================
describe('user data APIs still use Supabase', () => {
  it('getUserVaccinations 按 user_id / baby_id 过滤', async () => {
    mockSupabase.__setTableResponse('user_vaccinations', []);
    await api.getUserVaccinations('u1', 'b1');
    const builder = mockSupabase.__getLastBuilderForTable('user_vaccinations');
    expect(mockSupabase.from).toHaveBeenCalledWith('user_vaccinations');
    expect(builder._calls.some((c: MockCall) => c.method === 'eq' && c.args[0] === 'user_id' && c.args[1] === 'u1')).toBe(true);
    expect(builder._calls.some((c: MockCall) => c.method === 'eq' && c.args[0] === 'baby_id' && c.args[1] === 'b1')).toBe(true);
  });

  it('setVaccinationStatus 使用 upsert + onConflict', async () => {
    mockSupabase.__setTableResponse("user_vaccinations", { id: 'v1' });
    await api.setVaccinationStatus('u1', 'b1', 1, true, '2026-06-10');
    const builder = mockSupabase.__getLastBuilderForTable("user_vaccinations");

    const upsert = callFor(builder, 'upsert');
    expect(upsert).toBeTruthy();
    expect(argRecord(upsert.args[0]).dose_id).toBe(1);
    expect(argRecord(upsert.args[0]).is_vaccinated).toBe(true);
    expect(argRecord(upsert.args[0]).vaccinated_at).toBe('2026-06-10');
    expect(argRecord(upsert.args[1]).onConflict).toBe('baby_id,dose_id');
  });

  it('getUserPreparations 按 user_id / baby_id 过滤', async () => {
    mockSupabase.__setTableResponse('user_preparations', []);
    await api.getUserPreparations('u1', 'b1');
    const builder = mockSupabase.__getLastBuilderForTable('user_preparations');
    expect(mockSupabase.from).toHaveBeenCalledWith('user_preparations');
    expect(builder._calls.some((c: MockCall) => c.method === 'eq' && c.args[0] === 'user_id' && c.args[1] === 'u1')).toBe(true);
    expect(builder._calls.some((c: MockCall) => c.method === 'eq' && c.args[0] === 'baby_id' && c.args[1] === 'b1')).toBe(true);
  });

  it('setUserPreparation status=prepared 时设置 prepared_at', async () => {
    mockSupabase.__setTableResponse("user_preparations", { id: 'p1' });
    await api.setUserPreparation('u1', 'b1', 'item1', 'prepared');
    const builder = mockSupabase.__getLastBuilderForTable("user_preparations");
    const upsert = callFor(builder, 'upsert');
    expect(argRecord(upsert.args[0]).status).toBe('prepared');
    expect(typeof argRecord(upsert.args[0]).prepared_at).toBe('string');
  });

  it('setUserPreparation status=not_needed 时 prepared_at 为 null', async () => {
    mockSupabase.__setTableResponse("user_preparations", { id: 'p1' });
    await api.setUserPreparation('u1', 'b1', 'item1', 'not_needed');
    const builder = mockSupabase.__getLastBuilderForTable("user_preparations");
    const upsert = callFor(builder, 'upsert');
    expect(argRecord(upsert.args[0]).prepared_at).toBeNull();
  });
});

