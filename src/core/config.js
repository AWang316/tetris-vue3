// 游戏全局配置 — 修改此文件即可调整所有参数
export const CONFIG = {
  COLS: 10,          // 棋盘列数
  ROWS: 20,          // 棋盘行数
  CELL_SIZE: 30,     // 单格像素（canvas 内部逻辑尺寸）

  // 每级下落间隔(ms)，数组下标 = 等级(0-based)
  SPEED_TABLE: [800, 700, 600, 500, 400, 320, 250, 190, 140, 100],

  // 消行得分（1/2/3/4行）× 等级加成
  LINE_SCORES: [0, 100, 300, 500, 800],

  // 软下落每格得分
  SOFT_DROP_SCORE: 1,
  // 硬下落每格得分
  HARD_DROP_SCORE: 2,

  // 升级所需消行数
  LINES_PER_LEVEL: 10,

  // localStorage key
  STORAGE_KEY: 'tetris_best',
}
