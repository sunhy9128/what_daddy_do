# 001–022 迁移重放静态分析

日期：2026-12-03。目标：验证 001–022 能否在干净项目按序重放。未创建付费 Supabase 分支，采用静态分析。

## 结论

**001–022 在具备项目初始 schema 的干净 Supabase 项目上可按序重放**，未发现阻断性问题：

- 25 个 SQL 文件（含 008×2、016×3 同号拆分），按文件名字典序执行即为设计顺序
- 无重复 `CREATE TABLE`（无 `IF NOT EXISTS` 保护）冲突
- 无 `DROP TABLE` 后继续引用被删表的情况
- 001–022 不引用 023+ 才创建的对象（books / book_lists / book_list_items / daily_tips）

## 前提：初始 schema

以下表由 Supabase 项目初始 schema（Dashboard 手工建立）提供，**不在 001–022 迁移中**，静态扫描显示"未创建"是预期现象：

| 表 | 证据 |
|---|---|
| `tasks` / `records` | `020_rls_baseline_and_vaccines_fix.sql:5` 注释明确"CREATE TABLE IF NOT EXISTS 对已存在的表是 no-op，仅作文档与新环境重建用"，`:12`/`:32` 用 `IF NOT EXISTS` 补基线 |
| `community_posts` | `003_create_post_interactions.sql` 外键引用；项目初始 schema 表，ADR 0001 记录社区功能已移除但表保留 |
| `profiles` | Supabase Auth 基线 |

因此，010/016/018 中对 `tasks`/`records` 的 `ALTER TABLE` 在重放时依赖初始 schema 已存在——这是项目已知约束，非迁移缺陷。

## 同编号迁移的执行顺序

| 编号 | 文件（按字典序） |
|---|---|
| 008 | `008_create_preparation_and_support_tables.sql` → `008_create_vaccines.sql` |
| 016 | `016_add_hospital_fields.sql` → `016_add_streak_columns.sql` → `016_patch_prenatal_timeline_tasks.sql` |

两组内部无交叉依赖，字典序执行即可。

## 未验证范围

静态分析不能替代真实 Postgres 执行。以下需在真实干净环境验证（本次未创建，用户选择不创建付费分支）：

- SQL 语法与扩展依赖（如 `gen_random_uuid()`、`pgcrypto`）
- RLS 策略中的类型/角色引用
- 触发器、函数体的运行时正确性
- 006/013/018 等 `ALTER TABLE ADD COLUMN IF NOT EXISTS` 在空表上的行为

## 建议

若未来需要完整重放验证，可在 Supabase 预览分支（约 $0.01344/小时）或本地 Docker Postgres + Supabase CLI 中执行全部迁移，并按上表先建立初始 schema。
