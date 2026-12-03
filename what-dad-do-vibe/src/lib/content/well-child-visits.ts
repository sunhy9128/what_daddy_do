// Generated from Supabase well_child_visits on 2026-12-03; keep IDs stable for user records.

import type { WellChildVisit } from '../supabase';

export const WELL_CHILD_VISITS: WellChildVisit[] = [
  {
    "id": 1,
    "name": "新生儿家庭访视",
    "age_label": "出生后7天内",
    "min_age_days": 0,
    "max_age_days": 7,
    "recommended_age": "出院后7天内",
    "sort_order": 1,
    "is_key_visit": true,
    "notes": "社区医生上门访视，了解出生情况、喂养、黄疸、脐部护理等",
    "created_at": "2026-06-15T07:26:45.074013+00:00"
  },
  {
    "id": 2,
    "name": "满月/42天体检",
    "age_label": "28~42天",
    "min_age_days": 28,
    "max_age_days": 60,
    "recommended_age": "满月后至42天",
    "sort_order": 2,
    "is_key_visit": true,
    "notes": "首次返院体检，全面评估新生儿期发育",
    "created_at": "2026-06-15T07:26:45.074013+00:00"
  },
  {
    "id": 3,
    "name": "3月龄儿保",
    "age_label": "3月龄",
    "min_age_days": 61,
    "max_age_days": 120,
    "recommended_age": "出生后第3个月",
    "sort_order": 3,
    "is_key_visit": false,
    "notes": "评估早期运动发育和视听反应",
    "created_at": "2026-06-15T07:26:45.074013+00:00"
  },
  {
    "id": 4,
    "name": "6月龄儿保",
    "age_label": "6月龄",
    "min_age_days": 150,
    "max_age_days": 210,
    "recommended_age": "出生后第6个月（关键节点）",
    "sort_order": 4,
    "is_key_visit": true,
    "notes": "首次血常规筛查贫血，辅食添加指导",
    "created_at": "2026-06-15T07:26:45.074013+00:00"
  },
  {
    "id": 5,
    "name": "8月龄儿保",
    "age_label": "8月龄",
    "min_age_days": 210,
    "max_age_days": 270,
    "recommended_age": "出生后第8个月",
    "sort_order": 5,
    "is_key_visit": false,
    "notes": "复查血常规，评估爬行和精细运动",
    "created_at": "2026-06-15T07:26:45.074013+00:00"
  },
  {
    "id": 6,
    "name": "12月龄/1岁儿保",
    "age_label": "12月龄",
    "min_age_days": 330,
    "max_age_days": 400,
    "recommended_age": "出生后第12个月（关键节点）",
    "sort_order": 6,
    "is_key_visit": true,
    "notes": "全面发育评估，视力筛查，口腔检查",
    "created_at": "2026-06-15T07:26:45.074013+00:00"
  },
  {
    "id": 7,
    "name": "18月龄/1.5岁儿保",
    "age_label": "18月龄",
    "min_age_days": 500,
    "max_age_days": 570,
    "recommended_age": "出生后第18个月",
    "sort_order": 7,
    "is_key_visit": true,
    "notes": "心理行为发育评估，视力筛查",
    "created_at": "2026-06-15T07:26:45.074013+00:00"
  },
  {
    "id": 8,
    "name": "24月龄/2岁儿保",
    "age_label": "24月龄",
    "min_age_days": 680,
    "max_age_days": 780,
    "recommended_age": "出生后第24个月",
    "sort_order": 8,
    "is_key_visit": true,
    "notes": "血常规，视力筛查，口腔检查",
    "created_at": "2026-06-15T07:26:45.074013+00:00"
  },
  {
    "id": 9,
    "name": "30月龄/2.5岁儿保",
    "age_label": "30月龄",
    "min_age_days": 850,
    "max_age_days": 950,
    "recommended_age": "出生后第30个月",
    "sort_order": 9,
    "is_key_visit": false,
    "notes": "视力筛查，语言能力评估",
    "created_at": "2026-06-15T07:26:45.074013+00:00"
  },
  {
    "id": 10,
    "name": "36月龄/3岁儿保",
    "age_label": "36月龄（入园体检）",
    "min_age_days": 1000,
    "max_age_days": 1100,
    "recommended_age": "出生后第36个月（入园前）",
    "sort_order": 10,
    "is_key_visit": true,
    "notes": "入园前全面体检，含血常规、视力、口腔",
    "created_at": "2026-06-15T07:26:45.074013+00:00"
  },
  {
    "id": 11,
    "name": "4岁儿保",
    "age_label": "4岁",
    "min_age_days": 1400,
    "max_age_days": 1550,
    "recommended_age": "4周岁",
    "sort_order": 11,
    "is_key_visit": false,
    "notes": "学龄前常规体检",
    "created_at": "2026-06-15T07:26:45.074013+00:00"
  },
  {
    "id": 12,
    "name": "5岁儿保",
    "age_label": "5岁",
    "min_age_days": 1750,
    "max_age_days": 1900,
    "recommended_age": "5周岁",
    "sort_order": 12,
    "is_key_visit": false,
    "notes": "学龄前常规体检",
    "created_at": "2026-06-15T07:26:45.074013+00:00"
  },
  {
    "id": 13,
    "name": "6岁儿保",
    "age_label": "6岁（入学体检）",
    "min_age_days": 2100,
    "max_age_days": 2300,
    "recommended_age": "6周岁（入学前）",
    "sort_order": 13,
    "is_key_visit": true,
    "notes": "入学前全面体检，含血常规、视力、口腔",
    "created_at": "2026-06-15T07:26:45.074013+00:00"
  }
];
