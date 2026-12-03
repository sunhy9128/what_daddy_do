-- 028: 每日提示种子数据（40 条，5 阶段 × 8 条）
-- 来源：原 app/(tabs)/index.tsx 的 DAILY_TIPS 常量，按原顺序导入。
-- 重复执行安全：ON CONFLICT DO NOTHING。

INSERT INTO public.daily_tips (id, stage_key, content, sort_order) VALUES
-- 备孕期
('tip-preconception-01', 'preconception', '备孕期间，准爸爸补充叶酸和锌，有助于提高精子质量。', 1),
('tip-preconception-02', 'preconception', '戒烟戒酒至少3个月，给宝宝一个健康的开始。', 2),
('tip-preconception-03', 'preconception', '避免泡温泉、蒸桑拿，高温会影响精子活力。', 3),
('tip-preconception-04', 'preconception', '保持规律作息，每晚睡够7-8小时。', 4),
('tip-preconception-05', 'preconception', '多吃富含锌的食物，如瘦肉、海鲜、坚果。', 5),
('tip-preconception-06', 'preconception', '和准妈妈一起做孕前体检，了解双方身体状况。', 6),
('tip-preconception-07', 'preconception', '避免久坐，每小时起来活动5-10分钟。', 7),
('tip-preconception-08', 'preconception', '保持心情愉悦，压力太大会影响受孕几率。', 8),
-- 孕早期
('tip-first-01', 'first', '孕早期宝宝神经系统快速发育，爸爸要多陪准妈妈散步。', 1),
('tip-first-02', 'first', '为准妈妈准备清淡易消化的食物，少食多餐。', 2),
('tip-first-03', 'first', '陪准妈妈一起听产检结果，给她安全感。', 3),
('tip-first-04', 'first', '孕早期避免性生活，减少流产风险。', 4),
('tip-first-05', 'first', '陪准妈妈记录怀孕日记，留下美好回忆。', 5),
('tip-first-06', 'first', '为准妈妈准备缓解孕吐的小零食，如姜糖。', 6),
('tip-first-07', 'first', '学习孕期知识，了解这个阶段需要注意什么。', 7),
('tip-first-08', 'first', '给准妈妈多一些拥抱和安慰，她可能情绪波动。', 8),
-- 孕中期
('tip-second-01', 'second', '孕中期是宝宝大脑发育黄金期，多和宝宝说话。', 1),
('tip-second-02', 'second', '陪准妈妈做孕期瑜伽，增进感情又锻炼身体。', 2),
('tip-second-03', 'second', '孕中期可以开始准备宝宝用品了列个清单。', 3),
('tip-second-04', 'second', '每天花10分钟抚摸准妈妈的肚子，感受胎动。', 4),
('tip-second-05', 'second', '陪准妈妈数胎动，这是了解宝宝健康的好方法。', 5),
('tip-second-06', 'second', '孕中期睡眠质量可能下降，帮她准备孕妇枕。', 6),
('tip-second-07', 'second', '可以开始给宝宝讲故事，进行语言胎教。', 7),
('tip-second-08', 'second', '陪准妈妈拍照记录孕肚，留下珍贵纪念。', 8),
-- 孕晚期
('tip-third-01', 'third', '准备好待产包，放在车里随时可以出发。', 1),
('tip-third-02', 'third', '学习拉玛泽呼吸法，分娩时能帮到准妈妈。', 2),
('tip-third-03', 'third', '了解分娩信号：见红、破水、规律宫缩。', 3),
('tip-third-04', 'third', '和准妈妈讨论分娩计划，了解她的意愿。', 4),
('tip-third-05', 'third', '提前规划去医院的路线和时间。', 5),
('tip-third-06', 'third', '陪准妈妈练习分娩姿势，减轻分娩疼痛。', 6),
('tip-third-07', 'third', '给宝宝准备安全的婴儿床和寝具。', 7),
('tip-third-08', 'third', '准备好产后照顾妈妈和宝宝的一切。', 8),
-- 产后
('tip-postpartum-01', 'postpartum', '宝宝哭闹时，爸爸的安抚声有独特效果。', 1),
('tip-postpartum-02', 'postpartum', '换尿布时，用棉柔巾从前往后擦更干净。', 2),
('tip-postpartum-03', 'postpartum', '喂奶后记得拍嗝，竖抱10-15分钟效果好。', 3),
('tip-postpartum-04', 'postpartum', '每天给宝宝做抚触，促进发育又增进感情。', 4),
('tip-postpartum-05', 'postpartum', '记录宝宝的吃奶、睡眠、排便规律。', 5),
('tip-postpartum-06', 'postpartum', '让妈妈多休息，你来承担更多护理工作。', 6),
('tip-postpartum-07', 'postpartum', '多和宝宝说话、唱歌，促进语言发育。', 7),
('tip-postpartum-08', 'postpartum', '不要忽视妈妈的情绪，给她足够的关心。', 8)
ON CONFLICT (id) DO NOTHING;
