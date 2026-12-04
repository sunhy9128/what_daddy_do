-- 024: 静态内容代码单源收敛
-- 背景：2026-12 将 vaccines/vaccine_doses、preset_items、psychological_support、
-- food_safety、well_child_visits、well_child_checkup_items 导出到
-- src/lib/content/*，客户端不再从 Supabase 读取这些表。
--
-- 这些表仍被 user_vaccinations / user_preparations / user_well_child_records
-- 的外键引用，因此暂时保留；撤销 anon/authenticated 的读写权限，避免形成双源。

REVOKE ALL ON TABLE public.vaccines, public.vaccine_doses FROM anon, authenticated;
REVOKE ALL ON TABLE public.preset_items FROM anon, authenticated;
REVOKE ALL ON TABLE public.psychological_support FROM anon, authenticated;
REVOKE ALL ON TABLE public.food_safety FROM anon, authenticated;
REVOKE ALL ON TABLE public.well_child_visits, public.well_child_checkup_items FROM anon, authenticated;
