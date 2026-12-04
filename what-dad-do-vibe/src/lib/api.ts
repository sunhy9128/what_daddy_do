import { supabase, Task, Record, UrgentNote, Baby, Vaccine, VaccineDose, UserVaccination, PresetItem, UserPreparation, PsychologicalSupport, FoodSafety, WellChildVisit, WellChildCheckupItem, Book, BookList, BookListItem, BookWithHighlight, DailyTip } from '../lib/supabase';
import { VACCINES } from './content/vaccines';
import { VACCINE_DOSES } from './content/vaccine-doses';
import { PRESET_ITEMS } from './content/preset-items';
import { PSYCHOLOGICAL_SUPPORT } from './content/psychological-support';
import { FOOD_SAFETY } from './content/food-safety';
import { WELL_CHILD_VISITS } from './content/well-child-visits';
import { WELL_CHILD_CHECKUP_ITEMS } from './content/well-child-checkup-items';

// 孕期阶段
// 任务 CRUD
export async function getTasks(userId: string, babyId: string): Promise<Task[]> {
  const { data, error } = await supabase
    .from('tasks')
    .select('*')
    .eq('user_id', userId)
    .eq('baby_id', babyId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function createTask(task: Partial<Task>): Promise<Task> {
  const { data, error } = await supabase
    .from('tasks')
    .insert(task)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateTask(id: string, updates: Partial<Task>): Promise<Task> {
  const { data, error } = await supabase
    .from('tasks')
    .update(updates)
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteTask(id: string): Promise<void> {
  const { error } = await supabase.from('tasks').delete().eq('id', id);
  if (error) throw error;
}

export async function toggleTaskComplete(id: string, isCompleted: boolean): Promise<void> {
  const { error } = await supabase
    .from('tasks')
    .update({
      is_completed: isCompleted,
      completed_at: isCompleted ? new Date().toISOString() : null
    })
    .eq('id', id);
  if (error) throw error;
}

// 记录 CRUD
export async function getRecords(userId: string, babyId: string): Promise<Record[]> {
  const { data, error } = await supabase
    .from('records')
    .select('*')
    .eq('user_id', userId)
    .eq('baby_id', babyId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function createRecord(record: Partial<Record>): Promise<Record> {
  const { data, error } = await supabase
    .from('records')
    .insert(record)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteRecord(id: string): Promise<void> {
  const { error } = await supabase.from('records').delete().eq('id', id);
  if (error) throw error;
}


// 紧急关注 CRUD
export async function getUrgentNotes(userId: string): Promise<UrgentNote[]> {
  const { data, error } = await supabase
    .from('urgent_notes')
    .select('*')
    .eq('user_id', userId)
    .eq('is_active', true)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function createUrgentNote(note: Partial<UrgentNote>): Promise<UrgentNote> {
  const { data, error } = await supabase
    .from('urgent_notes')
    .insert(note)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function dismissUrgentNote(id: string): Promise<void> {
  const { error } = await supabase
    .from('urgent_notes')
    .update({ is_active: false, dismissed_at: new Date().toISOString() })
    .eq('id', id);
  if (error) throw error;
}

// 宝宝 CRUD
export async function getBabies(
  userId: string,
  opts?: { includeArchived?: boolean }
): Promise<Baby[]> {
  let query = supabase
    .from('babies')
    .select('*')
    .eq('user_id', userId)
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true });

  if (!opts?.includeArchived) {
    query = query.eq('is_archived', false);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

export async function createBaby(baby: Partial<Baby>): Promise<Baby> {
  const { data, error } = await supabase
    .from('babies')
    .insert({
      ...baby,
      is_active: baby.is_active ?? true,
      is_archived: baby.is_archived ?? false,
      sort_order: baby.sort_order ?? 0,
    })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateBaby(id: string, updates: Partial<Baby>): Promise<Baby> {
  const { data, error } = await supabase
    .from('babies')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

/** 归档宝宝（软删除） */
export async function archiveBaby(id: string): Promise<Baby> {
  return updateBaby(id, { is_archived: true, is_active: false });
}

/** 恢复已归档宝宝 */
export async function unarchiveBaby(id: string): Promise<Baby> {
  return updateBaby(id, { is_archived: false, is_active: true });
}

/** 重排宝宝顺序 */
export async function reorderBabies(userId: string, orderedIds: string[]): Promise<void> {
  await Promise.all(
    orderedIds.map((id, index) =>
      supabase
        .from('babies')
        .update({ sort_order: index, updated_at: new Date().toISOString() })
        .eq('id', id)
        .eq('user_id', userId)
    )
  );
}


// 疫苗参考数据：代码单源（原 vaccines / vaccine_doses 表，2026-12 收敛）
export async function getVaccines(): Promise<(Vaccine & { doses: VaccineDose[] })[]> {
  return [...VACCINES]
    .sort((a, b) => a.id - b.id)
    .map(v => ({
      ...v,
      doses: VACCINE_DOSES
        .filter(d => d.vaccine_id === v.id)
        .sort((a, b) => a.dose_number - b.dose_number || a.id - b.id),
    }));
}

export async function getUserVaccinations(userId: string, babyId: string): Promise<UserVaccination[]> {
  const { data, error } = await supabase
    .from('user_vaccinations')
    .select('*')
    .eq('user_id', userId)
    .eq('baby_id', babyId);
  if (error) throw error;
  return data || [];
}

export async function setVaccinationStatus(
  userId: string,
  babyId: string,
  doseId: number,
  isVaccinated: boolean,
  vaccinatedAt?: string
): Promise<UserVaccination> {
  const { data, error } = await supabase
    .from('user_vaccinations')
    .upsert({
      user_id: userId,
      baby_id: babyId,
      dose_id: doseId,
      is_vaccinated: isVaccinated,
      vaccinated_at: vaccinatedAt || null,
      updated_at: new Date().toISOString(),
    }, { onConflict: 'baby_id,dose_id' })
    .select()
    .single();
  if (error) throw error;
  return data;
}

// ==========================================================
// 物品准备 API
// ==========================================================

// 获取物品准备列表（按 period 筛选）——静态内容来自代码单源
export async function getPresetItems(period?: string): Promise<PresetItem[]> {
  return PRESET_ITEMS
    .filter(item => !period || item.period === period)
    .sort((a, b) => a.sort_order - b.sort_order || a.id.localeCompare(b.id));
}

// 获取多个 period 的物品（用于跨阶段显示）
export async function getPresetItemsByPeriods(periods: string[]): Promise<PresetItem[]> {
  const periodSet = new Set(periods);
  return PRESET_ITEMS
    .filter(item => periodSet.has(item.period))
    .sort((a, b) => a.sort_order - b.sort_order || a.id.localeCompare(b.id));
}

// 获取用户的物品准备状态
export async function getUserPreparations(userId: string, babyId: string): Promise<UserPreparation[]> {
  const { data, error } = await supabase
    .from('user_preparations')
    .select('*')
    .eq('user_id', userId)
    .eq('baby_id', babyId);
  if (error) throw error;
  return data || [];
}

// 设置用户物品准备状态（upsert）
export async function setUserPreparation(
  userId: string,
  babyId: string,
  itemId: string,
  status: 'not_prepared' | 'prepared' | 'not_needed'
): Promise<UserPreparation> {
  const now = new Date().toISOString();
  const payload: Partial<UserPreparation> = {
    user_id: userId,
    baby_id: babyId,
    item_id: itemId,
    status,
    updated_at: now,
  };

  if (status === 'prepared') {
    payload.prepared_at = now;
  } else {
    payload.prepared_at = null;
  }

  const { data, error } = await supabase
    .from('user_preparations')
    .upsert(payload, { onConflict: 'baby_id,item_id' })
    .select()
    .single();
  if (error) throw error;
  return data;
}

// ==========================================================
// 心理支持 API
// ==========================================================

// 获取心理支持内容列表（按 period 筛选）——静态内容来自代码单源
export async function getPsychologicalSupport(period?: string): Promise<PsychologicalSupport[]> {
  return PSYCHOLOGICAL_SUPPORT
    .filter(item => item.is_published && (!period || item.period === period))
    .sort((a, b) => a.sort_order - b.sort_order || a.id.localeCompare(b.id));
}

// 获取多个 period 的心理支持内容
export async function getPsychologicalSupportByPeriods(periods: string[]): Promise<PsychologicalSupport[]> {
  const periodSet = new Set(periods);
  return PSYCHOLOGICAL_SUPPORT
    .filter(item => item.is_published && periodSet.has(item.period))
    .sort((a, b) => a.sort_order - b.sort_order || a.id.localeCompare(b.id));
}

// 食物安全查询——静态内容来自代码单源
export async function getFoodSafety(): Promise<FoodSafety[]> {
  return [...FOOD_SAFETY].sort((a, b) => a.sort_order - b.sort_order || a.id.localeCompare(b.id));
}

// =====================
// 儿保检查 (Well-Child Checkup)
// =====================

/** 获取所有儿保时间点——静态内容来自代码单源 */
export async function getWellChildVisits(): Promise<WellChildVisit[]> {
  return [...WELL_CHILD_VISITS].sort((a, b) => a.sort_order - b.sort_order || a.id - b.id);
}

/** 批量获取所有检查项目（按 visit_id 分组）——静态内容来自代码单源 */
export async function getAllCheckupItems(): Promise<WellChildCheckupItem[]> {
  return [...WELL_CHILD_CHECKUP_ITEMS].sort(
    (a, b) => a.visit_id - b.visit_id || a.sort_order - b.sort_order || a.id - b.id
  );
}

// ==========================================================
// 书籍推荐 API（迁移 025/026，DB 只读）
// ==========================================================

/** 获取全部书单分组（按 sort_order） */
export async function getBookLists(): Promise<BookList[]> {
  const { data, error } = await supabase
    .from('book_lists')
    .select('*')
    .order('sort_order', { ascending: true });
  if (error) throw error;
  return (data || []) as BookList[];
}

/** 获取某个书单的书籍（含推荐语），按 sort_order 排序 */
export async function getBooksByListId(listId: string): Promise<BookWithHighlight[]> {
  const { data: items, error: itemsError } = await supabase
    .from('book_list_items')
    .select('*')
    .eq('book_list_id', listId)
    .order('sort_order', { ascending: true });
  if (itemsError) throw itemsError;
  const rows = (items || []) as BookListItem[];
  if (rows.length === 0) return [];

  const ids = rows.map(r => r.book_id);
  const { data: books, error: booksError } = await supabase
    .from('books')
    .select('*')
    .in('id', ids);
  if (booksError) throw booksError;
  const bookMap = new Map((books || []).map(b => [b.id, b as Book]));

  // 保持关联表的排序，过滤掉缺失的书籍
  return rows.flatMap(row => {
    const book = bookMap.get(row.book_id);
    return book ? [{ ...book, highlight: row.highlight }] : [];
  });
}

/** 一次性获取所有书单及其书籍，减少往返 */
export async function getAllBookListsWithBooks(): Promise<{ list: BookList; books: BookWithHighlight[] }[]> {
  const [lists, items] = await Promise.all([
    getBookLists(),
    (async () => {
      const { data, error } = await supabase.from('book_list_items').select('*').order('sort_order', { ascending: true });
      if (error) throw error;
      return (data || []) as BookListItem[];
    })(),
  ]);
  const { data: bookRows, error: booksError } = await supabase.from('books').select('*');
  if (booksError) throw booksError;
  const bookMap = new Map((bookRows || []).map(b => [b.id, b as Book]));

  return lists.map(list => ({
    list,
    books: items
      .filter(item => item.book_list_id === list.id)
      .flatMap(item => {
        const book = bookMap.get(item.book_id);
        return book ? [{ ...book, highlight: item.highlight }] : [];
      }),
  }));
}

/** 按阶段获取每日提示（DB 只读，按 sort_order 排序） */
export async function getDailyTipsByStage(stage: string): Promise<DailyTip[]> {
  const { data, error } = await supabase
    .from('daily_tips')
    .select('*')
    .eq('stage_key', stage)
    .order('sort_order', { ascending: true });
  if (error) throw error;
  return (data || []) as DailyTip[];
}

