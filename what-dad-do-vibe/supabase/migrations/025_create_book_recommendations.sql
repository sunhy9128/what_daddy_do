-- 025: 书籍推荐工具
-- 背景：2026-12 新增「书籍推荐」工具，按儿童年龄阶段展示幼儿读物与家长阅读书单。
-- 数据来源：小红书公开育儿书单笔记（0-3 岁英语启蒙分龄书单、3-6 岁绘本推荐、
-- 育儿博主家长必读书目等），结合经典启蒙书目交叉整理，逐条来源见 source_note。
--
-- 与 024 的静态内容不同：本书单按需求存储在数据库中，客户端只读。
-- 数据变更通过 Supabase Dashboard SQL Editor 执行，客户端无写权限。

-- 书籍主表
CREATE TABLE IF NOT EXISTS public.books (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  author TEXT NOT NULL,
  cover_url TEXT,
  publisher TEXT,
  description TEXT NOT NULL DEFAULT '',
  -- 读者类型：child = 幼儿读物，parent = 家长阅读
  audience TEXT NOT NULL CHECK (audience IN ('child', 'parent')),
  -- 适合的最小/最大月龄（0 表示出生起）
  min_months INTEGER NOT NULL DEFAULT 0,
  max_months INTEGER,
  -- 分类标签，如：认知启蒙、情绪管理、亲子沟通
  category TEXT NOT NULL DEFAULT '绘本',
  -- 来源说明（小红书博主/笔记主题）
  source_note TEXT,
  source_url TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 书单分组表：每个阶段一个分组
-- stage_key: infant(0-1岁) / toddler(1-3岁) / preschool(3-6岁) / parent(家长)
CREATE TABLE IF NOT EXISTS public.book_lists (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  subtitle TEXT NOT NULL DEFAULT '',
  stage_key TEXT NOT NULL CHECK (stage_key IN ('infant', 'toddler', 'preschool', 'parent')),
  audience TEXT NOT NULL CHECK (audience IN ('child', 'parent')),
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 书单与书籍关联（多对多）
CREATE TABLE IF NOT EXISTS public.book_list_items (
  book_list_id TEXT NOT NULL REFERENCES public.book_lists(id) ON DELETE CASCADE,
  book_id TEXT NOT NULL REFERENCES public.books(id) ON DELETE CASCADE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  highlight TEXT NOT NULL DEFAULT '',
  PRIMARY KEY (book_list_id, book_id)
);

-- 索引
CREATE INDEX IF NOT EXISTS idx_book_lists_stage ON public.book_lists(stage_key, sort_order);
CREATE INDEX IF NOT EXISTS idx_books_audience ON public.books(audience, sort_order);
CREATE INDEX IF NOT EXISTS idx_book_list_items_list ON public.book_list_items(book_list_id, sort_order);

-- RLS：公共静态书单，登录用户只读
ALTER TABLE public.books ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.book_lists ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.book_list_items ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Authenticated users can read books" ON public.books;
CREATE POLICY "Authenticated users can read books" ON public.books
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Authenticated users can read book lists" ON public.book_lists;
CREATE POLICY "Authenticated users can read book lists" ON public.book_lists
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Authenticated users can read book list items" ON public.book_list_items;
CREATE POLICY "Authenticated users can read book list items" ON public.book_list_items
  FOR SELECT TO authenticated USING (true);

-- anon 无权限；所有写入只能通过 Dashboard（service_role）
REVOKE ALL ON TABLE public.books, public.book_lists, public.book_list_items FROM anon;
REVOKE INSERT, UPDATE, DELETE ON TABLE public.books, public.book_lists, public.book_list_items FROM authenticated;
