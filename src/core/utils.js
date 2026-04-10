import { CONFIG } from './config.js'

const { LINE_SCORES, LINES_PER_LEVEL, SPEED_TABLE, STORAGE_KEY } = CONFIG

// 计算消行得分
export function calcScore(lines, level) {
  return (LINE_SCORES[lines] || 0) * (level + 1)
}

// 根据总消行数计算等级
export function calcLevel(totalLines) {
  return Math.min(Math.floor(totalLines / LINES_PER_LEVEL), SPEED_TABLE.length - 1)
}

// 根据等级获取下落间隔
export function getSpeed(level) {
  return SPEED_TABLE[Math.min(level, SPEED_TABLE.length - 1)]
}

// 本地最高分
export function loadBest() {
  try { return parseInt(localStorage.getItem(STORAGE_KEY)) || 0 }
  catch { return 0 }
}
export function saveBest(score) {
  try { localStorage.setItem(STORAGE_KEY, String(score)) }
  catch { /* ignore */ }
}
