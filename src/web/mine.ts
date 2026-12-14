// 陳家版：我的口袋名單（來源：陳億洲 Notion「美食餐廳資料庫」＋聊天中提到想吃的店，2026-12-14 整理）。
// 依「所在鄉鎮」掛到該鎮的主要車站，不代表走路一定到得了；沒有座標，按鈕用 Google 地圖搜尋店名。
// 要新增：在 MINE 加一筆，station 用車站 id（stations.json 的 id）。

export type MineRating = '強推' | '推薦' | '可再訪' | '普通' | '好吃但貴' | '評價有差異' | '想吃';

export interface MineSpot {
  station: string; // 車站 id
  name: string;
  /** Google 地圖搜尋用的字串（店名＋鄉鎮或地址） */
  q: string;
  rating: MineRating;
  /** 優先回訪 */
  star?: boolean;
  /** 推薦菜色／特色 */
  note?: string;
  /** 避雷 */
  avoid?: string;
}

export const MINE: MineSpot[] = [
  // 板橋 1020
  { station: '1020', name: '首烏客家餐廳', q: '首烏客家餐廳 板橋', rating: '強推', star: true, note: '白斬雞、芋香中卷、清蒸鱸魚、油蔥拌麵線、青椒炒牛肉、金沙竹筍；點小份即可' },
  { station: '1020', name: '凱撒蓮花泰國料理', q: '新北市板橋區縣民大道二段8號 凱撒蓮花', rating: '推薦', note: '牛肉、仁當牛肉、檸檬魚、烤饢', avoid: '薑黃烤魚普通、等比較久' },
  { station: '1020', name: '凱薩家宴中餐', q: '新北市板橋區縣民大道二段8號 家宴', rating: '可再訪', note: '雞湯、避風塘軟殼蝦、上海菜飯、油潑麵、紅糖糍粑', avoid: '元寶烏蔘肉、砂鍋臭豆腐' },
  { station: '1020', name: '軒妮士鐵板燒', q: '新北市板橋區中山路一段127號 軒妮士鐵板燒', rating: '推薦', note: '3,980 元雙人套餐；活龍蝦 Q 彈、鮑魚大顆' },
  { station: '1020', name: '立馬吃一鍋（板橋店）', q: '立馬吃一鍋 板橋', rating: '推薦', note: '湯頭好喝、海鮮新鮮' },

  // 瑞芳 7360、猴硐 7350、福隆 7290
  { station: '7360', name: '瑞芳阿華米粉湯', q: '瑞芳 阿華米粉湯', rating: '推薦', star: true, note: '米粉湯 Q，小菜不錯' },
  { station: '7360', name: '瑞芳龍鳳腿', q: '瑞芳 龍鳳腿', rating: '推薦', note: '像雞捲，好吃' },
  { station: '7360', name: '鼻頭阿珠老店活海鮮', q: '新北市瑞芳區鼻頭路115號', rating: '推薦', star: true, note: '藍尾蝦、炒飯、生魚片、檸檬透抽、烤軟絲、香煎鮑魚（在鼻頭，要轉車）' },
  { station: '7350', name: '猴硐礦工麵點仔', q: '猴硐 礦工麵點仔', rating: '推薦', star: true, note: '礦工麵 Q 彈；炸天婦羅、雞捲' },
  { station: '7290', name: '福隆上癮海鮮麵', q: '福隆 上癮海鮮麵', rating: '推薦', note: '小卷多但較小；湯頭無味精' },

  // 宜蘭 7190、礁溪 7210、羅東 7160、蘇澳 7120
  { station: '7190', name: '御廷鐵板燒', q: '宜蘭市自強路176號 御廷鐵板燒', rating: '推薦', note: '菲力、松阪豬、蚵串、蛋捲、九層塔蛋；比當代清淡又便宜', avoid: '羊排微腥' },
  { station: '7190', name: '二鬼麵舖', q: '宜蘭市新民路7號 二鬼麵舖', rating: '可再訪', note: '酸菜麵' },
  { station: '7190', name: '大成羊排麵', q: '宜蘭市 大成羊排麵', rating: '可再訪', note: '牛肉麵、滷豆乾、牛肚', avoid: '羊肉麵羊騷味重' },
  { station: '7190', name: '職人老滷', q: '宜蘭市新民路5號 職人老滷', rating: '普通', note: '平價', avoid: '滷味稍鹹' },
  { station: '7210', name: '礁溪賣漁郎', q: '礁溪 賣漁郎', rating: '可再訪', note: '魚好吃；1,300 元套餐' },
  { station: '7210', name: '塭底烤魚', q: '宜蘭縣礁溪鄉玉龍路二段572號 塭底烤魚', rating: '推薦', note: '魚與菜都不錯；約 1,230 元' },
  { station: '7160', name: '羅東富美海鮮火鍋', q: '羅東 富美海鮮火鍋', rating: '推薦', note: '羅東店比宜蘭店好吃' },
  { station: '7160', name: '羅東紅樓夢鐵板燒', q: '羅東 紅樓夢鐵板燒', rating: '可再訪', note: '下次請少油' },
  { station: '7120', name: '豐炊潮動', q: '蘇澳 豐炊潮動', rating: '推薦', star: true, note: '價格實惠、好吃；近蘇澳交流道' },
  { station: '7120', name: '蘇澳富美海鮮餐廳', q: '蘇澳 富美海鮮餐廳', rating: '可再訪' },

  // 花蓮 7000、新城 7030、池上 6070
  { station: '7000', name: '花蓮米噹', q: '花蓮 米噹', rating: '評價有差異', note: '一份筆記寫便宜好吃，在東大門同一條路上' },
  { station: '7000', name: '娜滋滋烤魚', q: '花蓮 娜滋滋烤魚', rating: '想吃', note: '下次池上＋花蓮兩天一夜的晚餐' },
  { station: '7030', name: '新城佳興冰果室', q: '新城 佳興冰果室', rating: '推薦', note: '好吃、便宜' },
  { station: '6070', name: '福原豆腐', q: '池上 中西三路70號 福原豆腐', rating: '強推', star: true, note: '炸豆腐外酥內軟，像芙蓉豆腐；醬也好吃' },
  { station: '6070', name: '大陸婆婆麵食館', q: '池上 大陸婆婆麵食館', rating: '推薦', note: '貓耳朵、大盤雞；大盤雞套餐已附晉糕和涼拌三絲，不用另點' },
  { station: '6070', name: '池上豆之間', q: '池上 豆之間', rating: '推薦', note: '塔塔醬豆包' },
  { station: '6070', name: '197 風味餐', q: '池上 197風味餐', rating: '想吃', note: '9/27 那趟沒吃到，下次想吃' },
  { station: '6070', name: '如初丼', q: '池上 如初丼', rating: '想吃', note: '下次池上＋花蓮兩天一夜的晚餐' },
  { station: '6070', name: '大池豆皮店', q: '池上 大埔路39之2號 大池豆皮店', rating: '普通', note: '豆皮早餐；07:00–14:00' },
  { station: '6070', name: '大地飯店便當', q: '池上 忠孝路210號 大地飯店', rating: '普通', note: '口味清淡，飯好吃', avoid: '炸雞腿太柴' },

  // 中壢 1100、楊梅 1120、湖口 1160、臺南 4220
  { station: '1100', name: '久違石頭火鍋', q: '桃園市中壢區中山東路三段115巷12號 久違石頭火鍋', rating: '推薦', star: true, note: '肉、青菜、烏龍麵好吃；點 1–3 號套餐', avoid: '海鮮普通，蝦滑不要拿' },
  { station: '1100', name: '東風東新疆大盤雞', q: '東風東新疆大盤雞 中壢', rating: '推薦', note: '大盤雞選最低辣度、土豆絲、甜不辣', avoid: '羊肚、小黃瓜太辣' },
  { station: '1100', name: '頤和園', q: '頤和園 中壢', rating: '推薦', note: '口味清淡、好吃' },
  { station: '1100', name: '坐著做員工食堂', q: '桃園市中壢區新生路181巷31號', rating: '可再訪', note: '五仔魚、味噌牛肉、紅酒燉牛肉' },
  { station: '1100', name: '8 house 碳烤牛排', q: '8 house 碳烤牛排 中壢', rating: '可再訪', note: 'Prime 板腱六分熟、牛肉湯；品質偶有不穩' },
  { station: '1120', name: '楊梅首烏客家海鮮餐廳', q: '楊梅 首烏客家海鮮餐廳', rating: '推薦', note: '水蓮、鳳梨龍鬚菜、豬頭肉；點餐可要求少油少鹽', avoid: '麵疙瘩有時太鹹' },
  { station: '1160', name: '新友飲食店', q: '湖口老街 新友飲食店', rating: '可再訪', note: '蒜苗炒鯊魚、筍絲（在湖口老街）', avoid: '濕炒米粉、薑絲炒大腸' },
  { station: '4220', name: '阿裕牛肉湯', q: '台南 阿裕牛肉湯', rating: '可再訪', note: '在仁德，離車站要開車' },
];

export function mineOfStation(stationId: string): MineSpot[] {
  const order: Record<MineRating, number> = { 強推: 0, 想吃: 1, 推薦: 2, 好吃但貴: 3, 可再訪: 4, 評價有差異: 5, 普通: 6 };
  return MINE.filter((m) => m.station === stationId).sort(
    (a, b) => Number(!!b.star) - Number(!!a.star) || order[a.rating] - order[b.rating],
  );
}

export function mineSearchUrl(m: MineSpot): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(m.q)}`;
}
