import AsyncStorage from '@react-native-async-storage/async-storage';

// =============================================================
// 工具配置唯一安全写入口
//
// 背景：onboarding 与首页都会写 user_tools_<userId>。
// 首页用 useState 异步加载后再 useEffect 保存，如果 onboarding 的
// 初始化写入和首页的陈旧 state 保存交错，后者会覆盖用户刚选的工具。
//
// 约定：
//   - 所有读写都经过本 service（storage.ts 的 load/saveActiveTools 也委托到这里）
//   - 每个用户一个串行队列，避免 AsyncStorage 写入交错
//   - initializeActiveTools 是"整体替换"语义，并开启抑制窗口：
//     在下次 loadActiveTools 之前，旧的无代次普通写入会被忽略，
//     从而阻止首页陈旧 state 覆盖 onboarding 的选择
// =============================================================

export interface StoredToolInstance {
  instanceId: string;
  toolId: string;
}

const keyFor = (userId: string) => `user_tools_${userId}`;

// 每个用户的写入串行队列：Promise 链尾
const writeQueues = new Map<string, Promise<unknown>>();

// 初始化抑制窗口：初始化写入后、首次重新读取前，忽略普通（无代次）写入
const suppressLegacyWrites = new Set<string>();

function enqueueWrite(userId: string, task: () => Promise<void>): Promise<void> {
  const prev = writeQueues.get(userId) ?? Promise.resolve();
  // 这里把上一环的错误吞掉，只用于链式排队；调用方拿到的 next 仍保留自己的 rejection。
  const next = prev.catch(() => undefined).then(task);
  writeQueues.set(userId, next);
  // 队列结束后清理引用，同时消费 rejection，避免未处理的 Promise rejection 终止测试进程。
  void next.catch(() => undefined).finally(() => {
    if (writeQueues.get(userId) === next) writeQueues.delete(userId);
  });
  return next;
}

/** 读取工具配置；读取会关闭初始化抑制窗口（表示页面已拿到最新数据） */
export async function loadActiveTools(userId: string): Promise<StoredToolInstance[]> {
  // 等待该用户所有排队中的写入完成，避免读到中间态
  await (writeQueues.get(userId) ?? Promise.resolve());
  suppressLegacyWrites.delete(userId);
  try {
    const json = await AsyncStorage.getItem(keyFor(userId));
    return json ? JSON.parse(json) as StoredToolInstance[] : [];
  } catch {
    return [];
  }
}

/**
 * 普通写入（页面工具增删/排序后调用）。
 * 若 onboarding 刚做过整体替换且页面尚未重新读取，则此次写入视为陈旧 state，忽略。
 */
export async function saveActiveTools(userId: string, tools: StoredToolInstance[]): Promise<void> {
  if (suppressLegacyWrites.has(userId)) return;
  return enqueueWrite(userId, async () => {
    try {
      await AsyncStorage.setItem(keyFor(userId), JSON.stringify(tools));
    } catch (e) {
      console.error('saveActiveTools failed', e);
    }
  });
}

/**
 * 初始化 / 整体替换工具配置（onboarding 完成时调用）。
 * 写入后开启抑制窗口，阻止随后到达的旧 state 写入覆盖之。
 */
export async function initializeActiveTools(userId: string, tools: StoredToolInstance[]): Promise<void> {
  await enqueueWrite(userId, async () => {
    await AsyncStorage.setItem(keyFor(userId), JSON.stringify(tools));
  });
  // 写入成功后再开启抑制窗口；失败时保持窗口关闭，允许正常重试。
  suppressLegacyWrites.add(userId);
}

// 仅供测试使用：清空内存中的队列与抑制状态
export function resetActiveToolsServiceForTest(): void {
  writeQueues.clear();
  suppressLegacyWrites.clear();
}
