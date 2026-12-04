export const panoramaFile = "tsim-l3-panorama-4403.png";
export const playerFeet = 750;
export const wakeBottoms = [494, 489, 489, 491, 495, 492, 486, 491];
export const balloonWorldPosition = .679;

export const stationEntrancePosition = .027;

// Plaque bounds measured in the original 4403 × 934 panorama.
// 海港城这一块 2026-12-02 重新量过：旧值 [2580,655,2727,735] 比牌匾大一圈（左多 15、右多 11、上多 7）。
export const highlightedPlaques = [
  [1335, 659, 1481, 697],   // 重庆大厦
  [1728, 658, 1844, 733],   // 红茶餐厅
  [2595, 661, 2716, 731],   // 海港城
];

export const artWidth = 4403;
export const artHeight = 934;
export const layerHeight = 819;

export const fleet = [
  { points: [[719,449],[726,423],[745,415],[758,426],[770,404],[778,390],[791,400],[802,431],[812,415],[828,422],[836,449],[829,468],[812,478],[747,478],[728,469]], waterX: 245, speed: 9 },
  { points: [[1152,444],[1171,434],[1185,421],[1211,421],[1222,428],[1267,433],[1298,441],[1294,453],[1275,461],[1172,461]], waterX: 245, speed: 10 },
  { points: [[1587,443],[1600,431],[1608,412],[1622,409],[1639,396],[1676,397],[1698,410],[1745,414],[1758,430],[1771,438],[1768,452],[1751,466],[1604,466]], waterX: 245, speed: 7 },
  { points: [[1958,445],[1976,438],[1991,423],[2011,422],[2017,413],[2047,412],[2063,421],[2080,425],[2102,443],[2098,456],[2086,466],[1979,466]], waterX: 245, speed: 13 },
  { points: [[2374,461],[2389,444],[2410,381],[2419,381],[2447,446],[2456,465],[2450,475],[2390,477]], waterX: 245, speed: 6 },
  { points: [[2655,438],[2680,432],[2690,411],[2699,408],[2709,421],[2816,421],[2827,412],[2851,412],[2870,423],[2877,441],[2893,446],[2886,460],[2870,470],[2686,470]], waterX: 245, speed: 8 },
  { points: [[2936,458],[2947,453],[2965,444],[2980,444],[2999,453],[2996,465],[2946,469]], waterX: 245, speed: 11 },
  { points: [[3328,449],[3345,437],[3355,424],[3376,422],[3389,428],[3424,435],[3449,443],[3447,456],[3431,469],[3343,469]], waterX: 245, speed: 9 },
];

// Bounds enclose the complete silhouette across every frame in each sheet.
export const walkers = [
  { name: "hat", frames: 5, left: 26, right: 102, x: 1050, feet: 731, speed: 43, artDirection: 1, bubble: "♥" },
  { name: "executive", frames: 5, left: 21, right: 106, x: 555, feet: 764, speed: 55, artDirection: 1, bubble: "?" },
  { name: "lawyer", frames: 5, left: 21, right: 106, x: 2034, feet: 737, speed: 49, artDirection: 1, bubble: "💤" },
  { name: "shopper", frames: 3, left: 9, right: 118, x: 1535, feet: 767, speed: -33, artDirection: -1, bubble: "💦" },
  { name: "grandfather", frames: 3, left: 18, right: 109, x: 2895, feet: 745, speed: -29, artDirection: -1, bubble: "!" },
];

// Picture-space hit areas and return points along the pedestrian route.
export const videoLandmarks = [
  { label: "九龙公园", bounds: [269, 585, 705, 804], returnAt: 470, file: "kowloon-park.mp4" },
  { label: "星光大道", bounds: [3590, 593, 4159, 810], returnAt: 3980, file: "avenue-of-stars.mp4" },
];
