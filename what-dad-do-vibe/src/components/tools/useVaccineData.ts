import { useEffect, useMemo, useRef, useState } from 'react';
import { getVaccines, getUserVaccinations, setVaccinationStatus } from '../../lib/api';
import { Vaccine, VaccineDose, UserVaccination } from '../../lib/supabase';

// 疫苗数据共享 hook：疫苗本（表格）与疫苗日历（时间线）共用加载/接种状态逻辑，
// 保留两种视图各自的用户可见行为不变。

export type VaccineWithDoses = Vaccine & { doses: VaccineDose[] };

export interface UseVaccineDataResult {
  vaccines: VaccineWithDoses[];
  userVax: Map<number, UserVaccination>;
  loading: boolean;
  // 按免费 / 自费分组（疫苗本表格用）
  grouped: { free: VaccineWithDoses[]; paid: VaccineWithDoses[] };
  // 写入接种状态：done=true 记录日期，done=false 取消记录
  updateVaccination: (doseId: number, babyId: string, done: boolean, dateStr?: string) => Promise<UserVaccination>;
}

export function useVaccineData(userId: string, babyId: string | null): UseVaccineDataResult {
  const [vaccines, setVaccines] = useState<VaccineWithDoses[]>([]);
  const [userVax, setUserVax] = useState<Map<number, UserVaccination>>(new Map());
  const [loading, setLoading] = useState(true);
  // 竞态保护：只接受最后一次请求的结果
  const requestIdRef = useRef(0);
  // 与原实现一致：仅在 userId 变化时重新加载，babyId 变化不触发（保持行为不变）
  const babyIdRef = useRef(babyId);
  babyIdRef.current = babyId;

  useEffect(() => {
    if (!userId) {
      setLoading(false);
      return;
    }
    const requestId = ++requestIdRef.current;
    setLoading(true);
    (async () => {
      try {
        const [vaxList, userVaxList] = await Promise.all([
          getVaccines(),
          getUserVaccinations(userId, babyIdRef.current!),
        ]);
        if (requestId !== requestIdRef.current) return;
        setVaccines(vaxList);
        const map = new Map<number, UserVaccination>();
        userVaxList.forEach(v => map.set(v.dose_id, v));
        setUserVax(map);
      } catch (e) {
        console.error('Failed to load vaccine data:', e);
      } finally {
        if (requestId === requestIdRef.current) setLoading(false);
      }
    })();
  }, [userId]);

  const grouped = useMemo(() => ({
    free: vaccines.filter(v => v.category === '免费'),
    paid: vaccines.filter(v => v.category === '自费'),
  }), [vaccines]);

  const updateVaccination = async (
    doseId: number,
    targetBabyId: string,
    done: boolean,
    dateStr?: string,
  ): Promise<UserVaccination> => {
    const res = done
      ? await setVaccinationStatus(userId, targetBabyId, doseId, true, dateStr)
      : await setVaccinationStatus(userId, targetBabyId, doseId, false);
    setUserVax(prev => {
      const next = new Map(prev);
      next.set(doseId, res);
      return next;
    });
    return res;
  };

  return { vaccines, userVax, loading, grouped, updateVaccination };
}
