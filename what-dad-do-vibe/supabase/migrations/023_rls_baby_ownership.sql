-- 023: RLS 补 baby 归属校验
-- 背景：020 及更早策略仅校验 auth.uid() = user_id，客户端传入的 baby_id
-- 虽然带外键，但外键只保证宝宝存在，不保证属于当前用户。
-- 本迁移把 baby_id 相关表的策略替换为 user_id + baby ownership 双校验。

ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_vaccinations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_preparations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_well_child_records ENABLE ROW LEVEL SECURITY;

-- tasks
DROP POLICY IF EXISTS "Users can read/write their own tasks" ON public.tasks;
CREATE POLICY "Users can read/write their own tasks" ON public.tasks
  FOR ALL
  USING (
    auth.uid() = user_id
    AND EXISTS (
      SELECT 1 FROM public.babies b
      WHERE b.id = tasks.baby_id AND b.user_id = auth.uid()
    )
  )
  WITH CHECK (
    auth.uid() = user_id
    AND EXISTS (
      SELECT 1 FROM public.babies b
      WHERE b.id = tasks.baby_id AND b.user_id = auth.uid()
    )
  );

-- records
DROP POLICY IF EXISTS "Users can read/write their own records" ON public.records;
CREATE POLICY "Users can read/write their own records" ON public.records
  FOR ALL
  USING (
    auth.uid() = user_id
    AND EXISTS (
      SELECT 1 FROM public.babies b
      WHERE b.id = records.baby_id AND b.user_id = auth.uid()
    )
  )
  WITH CHECK (
    auth.uid() = user_id
    AND EXISTS (
      SELECT 1 FROM public.babies b
      WHERE b.id = records.baby_id AND b.user_id = auth.uid()
    )
  );

-- user_vaccinations
DROP POLICY IF EXISTS "Users can view their own vaccinations" ON public.user_vaccinations;
CREATE POLICY "Users can view their own vaccinations" ON public.user_vaccinations
  FOR SELECT USING (
    auth.uid() = user_id
    AND EXISTS (
      SELECT 1 FROM public.babies b
      WHERE b.id = user_vaccinations.baby_id AND b.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Users can insert their own vaccinations" ON public.user_vaccinations;
CREATE POLICY "Users can insert their own vaccinations" ON public.user_vaccinations
  FOR INSERT WITH CHECK (
    auth.uid() = user_id
    AND EXISTS (
      SELECT 1 FROM public.babies b
      WHERE b.id = user_vaccinations.baby_id AND b.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Users can update their own vaccinations" ON public.user_vaccinations;
CREATE POLICY "Users can update their own vaccinations" ON public.user_vaccinations
  FOR UPDATE
  USING (
    auth.uid() = user_id
    AND EXISTS (
      SELECT 1 FROM public.babies b
      WHERE b.id = user_vaccinations.baby_id AND b.user_id = auth.uid()
    )
  )
  WITH CHECK (
    auth.uid() = user_id
    AND EXISTS (
      SELECT 1 FROM public.babies b
      WHERE b.id = user_vaccinations.baby_id AND b.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "user_vaccinations_delete" ON public.user_vaccinations;
CREATE POLICY "user_vaccinations_delete" ON public.user_vaccinations
  FOR DELETE USING (
    auth.uid() = user_id
    AND EXISTS (
      SELECT 1 FROM public.babies b
      WHERE b.id = user_vaccinations.baby_id AND b.user_id = auth.uid()
    )
  );

-- user_preparations
DROP POLICY IF EXISTS "用户可查看自己的准备记录" ON public.user_preparations;
CREATE POLICY "用户可查看自己的准备记录" ON public.user_preparations
  FOR SELECT USING (
    auth.uid() = user_id
    AND EXISTS (
      SELECT 1 FROM public.babies b
      WHERE b.id = user_preparations.baby_id AND b.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "用户可创建自己的准备记录" ON public.user_preparations;
CREATE POLICY "用户可创建自己的准备记录" ON public.user_preparations
  FOR INSERT WITH CHECK (
    auth.uid() = user_id
    AND EXISTS (
      SELECT 1 FROM public.babies b
      WHERE b.id = user_preparations.baby_id AND b.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "用户可更新自己的准备记录" ON public.user_preparations;
CREATE POLICY "用户可更新自己的准备记录" ON public.user_preparations
  FOR UPDATE
  USING (
    auth.uid() = user_id
    AND EXISTS (
      SELECT 1 FROM public.babies b
      WHERE b.id = user_preparations.baby_id AND b.user_id = auth.uid()
    )
  )
  WITH CHECK (
    auth.uid() = user_id
    AND EXISTS (
      SELECT 1 FROM public.babies b
      WHERE b.id = user_preparations.baby_id AND b.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "用户可删除自己的准备记录" ON public.user_preparations;
CREATE POLICY "用户可删除自己的准备记录" ON public.user_preparations
  FOR DELETE USING (
    auth.uid() = user_id
    AND EXISTS (
      SELECT 1 FROM public.babies b
      WHERE b.id = user_preparations.baby_id AND b.user_id = auth.uid()
    )
  );

-- user_well_child_records
DROP POLICY IF EXISTS "用户可查看自己的儿保记录" ON public.user_well_child_records;
CREATE POLICY "用户可查看自己的儿保记录" ON public.user_well_child_records
  FOR SELECT USING (
    auth.uid() = user_id
    AND EXISTS (
      SELECT 1 FROM public.babies b
      WHERE b.id = user_well_child_records.baby_id AND b.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "用户可创建自己的儿保记录" ON public.user_well_child_records;
CREATE POLICY "用户可创建自己的儿保记录" ON public.user_well_child_records
  FOR INSERT WITH CHECK (
    auth.uid() = user_id
    AND EXISTS (
      SELECT 1 FROM public.babies b
      WHERE b.id = user_well_child_records.baby_id AND b.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "用户可更新自己的儿保记录" ON public.user_well_child_records;
CREATE POLICY "用户可更新自己的儿保记录" ON public.user_well_child_records
  FOR UPDATE
  USING (
    auth.uid() = user_id
    AND EXISTS (
      SELECT 1 FROM public.babies b
      WHERE b.id = user_well_child_records.baby_id AND b.user_id = auth.uid()
    )
  )
  WITH CHECK (
    auth.uid() = user_id
    AND EXISTS (
      SELECT 1 FROM public.babies b
      WHERE b.id = user_well_child_records.baby_id AND b.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "用户可删除自己的儿保记录" ON public.user_well_child_records;
CREATE POLICY "用户可删除自己的儿保记录" ON public.user_well_child_records
  FOR DELETE USING (
    auth.uid() = user_id
    AND EXISTS (
      SELECT 1 FROM public.babies b
      WHERE b.id = user_well_child_records.baby_id AND b.user_id = auth.uid()
    )
  );

-- 执行后建议核对历史脏数据：
-- SELECT 'tasks' AS tbl, count(*) FROM public.tasks t
--   LEFT JOIN public.babies b ON b.id = t.baby_id
--   WHERE b.id IS NULL OR b.user_id <> t.user_id;
