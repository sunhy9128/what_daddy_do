-- 027: 首页每日提示（daily tips）
-- 背景：首页「今日贴士」原先硬编码在 app/(tabs)/index.tsx 的 DAILY_TIPS 常量中，
-- 现改为数据库存储，便于不发布版本即可更新内容。
-- 与 025/026 书籍推荐一致：公共静态内容，登录用户只读，客户端无写权限。

CREATE TABLE IF NOT EXISTS public.daily_tips (
  id TEXT PRIMARY KEY,
  stage_key TEXT NOT NULL CHECK (stage_key IN ('preconception', 'first', 'second', 'third', 'postpartum')),
  content TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_daily_tips_stage ON public.daily_tips(stage_key, sort_order);

ALTER TABLE public.daily_tips ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Authenticated users can read daily tips" ON public.daily_tips;
CREATE POLICY "Authenticated users can read daily tips" ON public.daily_tips
  FOR SELECT TO authenticated USING (true);

REVOKE ALL ON TABLE public.daily_tips FROM anon;
REVOKE INSERT, UPDATE, DELETE ON TABLE public.daily_tips FROM authenticated;
