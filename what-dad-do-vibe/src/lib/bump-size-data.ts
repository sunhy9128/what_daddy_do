// 孕期周数 → 水果/食物大小对比
// 来源：国家孕婴网、What to Expect、BabyCenter 综合整理
import { BUMP_SVG_DATA } from './bump-svg-data';
export interface BumpSizeEntry {
  week: number;
  fruit: string;
  /** 内联 SVG 矢量图（Twemoji），按水果名映射 */
  image: string;
  lengthCm: string;
  weightG: string;
  description: string;
}


export const BUMP_SIZE_DATA: BumpSizeEntry[] = [
  { week: 4,  fruit: '罂粟籽',   image: BUMP_SVG_DATA['罂粟籽'], lengthCm: '0.1',  weightG: '<1',    description: '胚胎着床，开始分泌HCG' },
  { week: 5,  fruit: '芝麻',     image: BUMP_SVG_DATA['芝麻'], lengthCm: '0.2',  weightG: '<1',    description: '心脏开始跳动，神经管形成' },
  { week: 6,  fruit: '绿豆',     image: BUMP_SVG_DATA['绿豆'], lengthCm: '0.4',  weightG: '<1',    description: '头部、四肢雏形出现' },
  { week: 7,  fruit: '蓝莓',     image: BUMP_SVG_DATA['蓝莓'], lengthCm: '1.0',  weightG: '<1',    description: '大脑快速发育，面部器官形成' },
  { week: 8,  fruit: '樱桃',     image: BUMP_SVG_DATA['樱桃'], lengthCm: '1.6',  weightG: '1',     description: '手指脚趾分化，开始轻微活动' },
  { week: 9,  fruit: '橄榄',     image: BUMP_SVG_DATA['橄榄'], lengthCm: '2.3',  weightG: '2',     description: '胎芽变胎儿，主要器官已形成' },
  { week: 10, fruit: '红枣',     image: BUMP_SVG_DATA['红枣'], lengthCm: '3.1',  weightG: '4',     description: '四肢可以弯曲，脐带清晰可见' },
  { week: 11, fruit: '无花果',   image: BUMP_SVG_DATA['无花果'], lengthCm: '4.1',  weightG: '7',     description: '头部占身体一半，生殖器开始发育' },
  { week: 12, fruit: '柠檬',     image: BUMP_SVG_DATA['柠檬'], lengthCm: '5.4',  weightG: '14',    description: 'NT检查窗口期，胎儿开始吞咽羊水' },
  { week: 13, fruit: '豌豆荚',   image: BUMP_SVG_DATA['豌豆荚'], lengthCm: '6.7',  weightG: '23',    description: '声带形成，开始产生尿液' },
  { week: 14, fruit: '柠檬',     image: BUMP_SVG_DATA['柠檬'], lengthCm: '8.0',  weightG: '43',    description: '长出胎毛，开始有吮吸反射' },
  { week: 15, fruit: '橙子',     image: BUMP_SVG_DATA['橙子'], lengthCm: '9.3',  weightG: '70',    description: '骨骼变硬，妈妈可能感受到胎动' },
  { week: 16, fruit: '牛油果',   image: BUMP_SVG_DATA['牛油果'], lengthCm: '10.8', weightG: '100',   description: '头部竖直，耳朵位置固定，中期唐筛' },
  { week: 17, fruit: '洋葱',     image: BUMP_SVG_DATA['洋葱'], lengthCm: '11.8', weightG: '140',   description: '脂肪开始囤积，脐带变粗变强' },
  { week: 18, fruit: '甜椒',     image: BUMP_SVG_DATA['甜椒'], lengthCm: '13.0', weightG: '190',   description: '胎动更明显，开始感知外界声音' },
  { week: 19, fruit: '芒果',     image: BUMP_SVG_DATA['芒果'], lengthCm: '14.2', weightG: '240',   description: '胎脂覆盖保护皮肤，女宝宝卵巢形成' },
  { week: 20, fruit: '香蕉',     image: BUMP_SVG_DATA['香蕉'], lengthCm: '15.5', weightG: '300',   description: '大排畸B超，可以清楚看到器官结构' },
  { week: 21, fruit: '石榴',     image: BUMP_SVG_DATA['石榴'], lengthCm: '16.8', weightG: '360',   description: '味蕾形成，能尝到羊水的味道' },
  { week: 22, fruit: '椰子',     image: BUMP_SVG_DATA['椰子'], lengthCm: '18.1', weightG: '430',   description: '眉毛和睫毛长出，皮肤变薄变红' },
  { week: 23, fruit: '葡萄柚',   image: BUMP_SVG_DATA['葡萄柚'], lengthCm: '19.4', weightG: '500',   description: '肺部血管发育，为呼吸做准备' },
  { week: 24, fruit: '玉米',     image: BUMP_SVG_DATA['玉米'], lengthCm: '20.7', weightG: '600',   description: '糖耐量测试，宝宝听觉系统成熟' },
  { week: 25, fruit: '花椰菜',   image: BUMP_SVG_DATA['花椰菜'], lengthCm: '22.0', weightG: '660',   description: '开始有睡眠-清醒周期' },
  { week: 26, fruit: '生菜',     image: BUMP_SVG_DATA['生菜'], lengthCm: '23.3', weightG: '760',   description: '眼睛可以睁开，会吸吮手指' },
  { week: 27, fruit: '花椰菜',   image: BUMP_SVG_DATA['花椰菜'], lengthCm: '24.6', weightG: '875',   description: '大脑发育高峰期，对声音有反应' },
  { week: 28, fruit: '茄子',     image: BUMP_SVG_DATA['茄子'], lengthCm: '26.0', weightG: '1000',  description: '小排畸B超，宝宝能眨眼' },
  { week: 29, fruit: '南瓜',     image: BUMP_SVG_DATA['南瓜'], lengthCm: '27.2', weightG: '1150',  description: '肌肉和肺部继续发育，胎位逐渐固定' },
  { week: 30, fruit: '白菜',     image: BUMP_SVG_DATA['白菜'], lengthCm: '28.5', weightG: '1310',  description: '骨髓开始造血，头发变密' },
  { week: 31, fruit: '椰子',     image: BUMP_SVG_DATA['椰子'], lengthCm: '29.8', weightG: '1500',  description: '体脂率上升，可以协调地吮吸' },
  { week: 32, fruit: '哈密瓜',   image: BUMP_SVG_DATA['哈密瓜'], lengthCm: '31.0', weightG: '1700',  description: '胎心监护开始，宝宝可能转为头位' },
  { week: 33, fruit: '菠萝',     image: BUMP_SVG_DATA['菠萝'], lengthCm: '32.3', weightG: '1900',  description: '指甲长到指尖，皮肤变粉嫩' },
  { week: 34, fruit: '南瓜',     image: BUMP_SVG_DATA['南瓜'], lengthCm: '33.5', weightG: '2100',  description: 'B族链球菌检测，免疫系统加强' },
  { week: 35, fruit: '蜜瓜',     image: BUMP_SVG_DATA['蜜瓜'], lengthCm: '34.8', weightG: '2400',  description: '肾脏发育完成，排泄功能完善' },
  { week: 36, fruit: '西瓜',     image: BUMP_SVG_DATA['西瓜'], lengthCm: '36.0', weightG: '2600',  description: '分娩方式评估，肺部基本成熟' },
  { week: 37, fruit: '西瓜',     image: BUMP_SVG_DATA['西瓜'], lengthCm: '37.2', weightG: '2900',  description: '足月！随时可能发动' },
  { week: 38, fruit: '小冬瓜',   image: BUMP_SVG_DATA['小冬瓜'], lengthCm: '38.4', weightG: '3100',  description: '胎脂开始脱落，头入盆' },
  { week: 39, fruit: '西瓜',     image: BUMP_SVG_DATA['西瓜'], lengthCm: '39.6', weightG: '3300',  description: '等待发动，宝宝继续囤积脂肪' },
  { week: 40, fruit: '小南瓜',   image: BUMP_SVG_DATA['小南瓜'], lengthCm: '40.8', weightG: '3500',  description: '预产期！准备好迎接宝宝了' },
];

export function getBumpSizeForWeek(week: number): BumpSizeEntry | null {
  // 找最接近的周数
  return BUMP_SIZE_DATA.reduce((best, curr) => {
    if (!best) return curr;
    return Math.abs(curr.week - week) < Math.abs(best.week - week) ? curr : best;
  }, null as BumpSizeEntry | null);
}
