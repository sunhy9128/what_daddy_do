/**
 * AppContext — 全局状态管理
 *
 * 拆分后的构架：
 * - AppContext.tsx     → Provider 外壳 + loadUserData + 类型重导出
 * - types.ts          → AppState / Action / reducer / initialState
 * - notifyError.ts    → 跨平台错误反馈工具
 * - ensurePresetTasks.ts → 预设任务注入工具
 * - hooks/useTaskActions.ts     → toggleTask / addTask / removeTask / updateTask
 * - hooks/useUrgentNoteActions.ts → addUrgentNote / dismissUrgentNote
 * - hooks/useBabyActions.ts     → addBaby / updateBabyGender / setActiveBaby / archiveBaby / reorderBabies
 *
 * 阶段/年龄口径统一由 lib/stages.ts 计算，本文件只负责把派生结果 dispatch 进 state。
 */
import { createContext, useContext, useEffect, useReducer, useCallback, useRef, ReactNode } from 'react';
import { AppState as RNAppState } from 'react-native';
import { useAuth } from './AuthContext';
import {
  getBabies, getTasks, getUrgentNotes,
} from '../lib/api';
import { calculateBabyStatus } from '../lib/stages';
import { loadCurrentBabyId, saveCurrentBabyId } from '../lib/storage';
import { useTaskActions } from './hooks/useTaskActions';
import { useUrgentNoteActions } from './hooks/useUrgentNoteActions';
import { useBabyActions } from './hooks/useBabyActions';
import { ensurePresetTasksForBaby } from './ensurePresetTasks';
import { initialState, reducer } from './types';
import type { AppState, AppAction, Baby } from './types';

// ─── 类型重导出（保持所有 useApp 调用者兼容） ───
export type {
  Task,
  UrgentNote,
  Baby,
  AppState,
  AppAction,
} from './types';

// 额外导出 initialState / reducer 供测试和内部使用
export { initialState, reducer } from './types';

// ─── Context shape ───
interface AppContextType {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
  toggleTask: (id: string) => Promise<void>;
  addTask: (task: Partial<import('./types').Task>) => Promise<void>;
  updateTask: (id: string, updates: Partial<import('./types').Task>) => Promise<void>;
  removeTask: (id: string) => Promise<void>;
  addUrgentNote: (content: string) => Promise<void>;
  dismissUrgentNote: (id: string) => Promise<void>;
  addBaby: (dueDate: string, name?: string, birthDate?: string, hospitalName?: string, hospitalLocation?: import('../lib/supabase').HospitalLocation | null) => Promise<void>;
  updateBabyGender: (babyId: string, gender: string, dueDate?: string, birthDate?: string, name?: string, hospitalName?: string, hospitalLocation?: import('../lib/supabase').HospitalLocation | null) => Promise<void>;
  setActiveBaby: (id: string) => Promise<void>;
  archiveBaby: (id: string) => Promise<void>;
  reorderBabies: (orderedIds: string[]) => Promise<void>;
}

const AppContext = createContext<AppContextType | null>(null);

/** 只从 babies 列表派生阶段/孕周/年龄，避免各调用点自行计算导致口径漂移 */
function deriveBabyStatus(babies: Baby[], currentBabyId: string | null) {
  const active = currentBabyId
    ? babies.find(b => b.id === currentBabyId && !b.is_archived)
    : undefined;
  const fallback = babies.find(b => !b.is_archived);
  const baby = active ?? fallback;
  const status = calculateBabyStatus(baby?.dueDate, baby?.birthDate);
  return {
    stage: status.stage,
    weeksPregnant: status.weeksPregnant,
    birthAgeLabel: status.birthAgeLabel,
  };
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const { user } = useAuth();

  // ─── 子 hook 组合 ───
  const taskActions = useTaskActions(user, state, dispatch);
  const urgentNoteActions = useUrgentNoteActions(user, state, dispatch);
  const babyActions = useBabyActions(user, state, dispatch);

  // ref 持有最新 babies/currentBabyId，供 AppState 跨天重算使用（避免闭包过时）
  const stateRef = useRef({ babies: state.babies, currentBabyId: state.currentBabyId });
  useEffect(() => {
    stateRef.current = { babies: state.babies, currentBabyId: state.currentBabyId };
  }, [state.babies, state.currentBabyId]);

  // ─── 数据加载 / 登出清理 ───
  const loadUserData = useCallback(async () => {
    if (!user) return;
    const userId = user.id;
    try {
      dispatch({ type: 'SET_LOADING', payload: true });

      // 从 DB 获取所有宝宝（按 sort_order 排序，排除已归档）
      const babiesData = await getBabies(userId);
      const activeBabies = babiesData.filter(b => !b.is_archived);

      // 持久化中读上次 currentBabyId，首位 active 宝宝兜底
      const persisted = await loadCurrentBabyId(userId);
      const currentBaby = activeBabies.find(b => b.id === persisted) ?? activeBabies[0] ?? null;
      const currentBabyId = currentBaby?.id ?? null;
      await saveCurrentBabyId(userId, currentBabyId);

      // 阶段/孕周/年龄统一由 stages.ts 计算（同一 now 口径）
      const status = calculateBabyStatus(currentBaby?.due_date, currentBaby?.birth_date);

      // 并行拉取按当前宝宝维度的数据
      const [tasksData, urgentNotesData] = await Promise.all([
        currentBabyId ? getTasks(userId, currentBabyId) : Promise.resolve([]),
        getUrgentNotes(userId),
      ]);

      const today = new Date();
      const todayStr = today.toISOString().split('T')[0];

      dispatch({
        type: 'SET_TASKS',
        payload: tasksData.map(t => ({
          id: t.id,
          title: t.title,
          description: t.description || undefined,
          stage: t.stage as import('./types').AppState['stage'],
          type: t.type,
          taskSubtype: t.task_subtype || 'one_time',
          dueDate: t.due_date || undefined,
          completedAt: t.completed_at || undefined,
          dailyCount: t.daily_date === todayStr ? t.daily_count : 0,
          dailyDate: t.daily_date === todayStr ? t.daily_date : undefined,
          isCompleted: t.type === 'checkin' ? t.last_checkin_date === todayStr : t.is_completed,
          streakCount: t.streak_count || 0,
          lastCheckinDate: t.last_checkin_date || undefined,
        })),
      });

      dispatch({
        type: 'SET_URGENT_NOTES',
        payload: urgentNotesData.map(n => ({
          id: n.id,
          content: n.content,
          isActive: n.is_active,
          createdAt: n.created_at,
        })),
      });

      dispatch({
        type: 'SET_BABIES',
        payload: {
          babies: (babiesData || []).map(b => ({
            id: b.id,
            dueDate: b.due_date,
            birthDate: b.birth_date,
            name: b.name,
            gender: b.gender || undefined,
            is_active: b.is_active,
            is_archived: b.is_archived,
            sort_order: b.sort_order,
            hospitalName: b.hospital_name,
            hospitalLocation: b.hospital_location,
          })),
          stage: status.stage,
          weeksPregnant: status.weeksPregnant,
          birthAgeLabel: status.birthAgeLabel,
        },
      });

      dispatch({ type: 'SET_CURRENT_BABY', payload: currentBabyId });

      // 预设任务注入：按 (user_id, baby_id, title, stage) 去重，每个宝宝独立种入全套预设
      if (currentBabyId) {
        await ensurePresetTasksForBaby(userId, currentBabyId);
      }
    } catch (error) {
      console.error('Failed to load user data:', error);
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      loadUserData();
    } else {
      // 登出后清理 state，避免下一个登录账号短暂看到旧数据
      dispatch({ type: 'RESET' });
    }
  }, [user, loadUserData]);

  // ─── 跨天重算：App 从后台回到前台时重新派生阶段/孕周/年龄 ───
  // stages.ts 以 new Date() 为基准；跨天后 state 中的旧值会过期。
  // 监听 AppState.active 即可覆盖“后台跨天再打开”的主要场景，并与 loadUserData 口径一致。
  useEffect(() => {
    let lastRecalcDay = new Date().toDateString();
    const subscription = RNAppState.addEventListener('change', nextState => {
      if (nextState !== 'active') return;
      const today = new Date().toDateString();
      if (today === lastRecalcDay) return;
      lastRecalcDay = today;
      const { babies, currentBabyId } = stateRef.current;
      if (babies.length === 0) return;
      const derived = deriveBabyStatus(babies, currentBabyId);
      dispatch({
        type: 'SET_BABIES',
        payload: { babies, ...derived },
      });
    });
    return () => subscription.remove();
  }, []);

  const value: AppContextType = {
    state,
    dispatch,
    ...taskActions,
    ...urgentNoteActions,
    ...babyActions,
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
}
