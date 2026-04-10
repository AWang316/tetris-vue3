import { CONFIG } from './config.js'
import { getCells } from './pieces.js'

const { ROWS, COLS } = CONFIG

// 创建空矩阵
export function createMatrix() {
  return Array.from({ length: ROWS }, () => Array(COLS).fill(null))
}

// 碰撞检测：返回 true 表示有碰撞
export function hasCollision(matrix, key, rotation, row, col) {
  const cells = getCells(key, rotation, row, col)
  return cells.some(([r, c]) =>
    r < 0 || r >= ROWS || c < 0 || c >= COLS || matrix[r][c] !== null
  )
}

// 将当前方块锁定到矩阵
export function lockPiece(matrix, key, rotation, row, col, color) {
  const cells = getCells(key, rotation, row, col)
  cells.forEach(([r, c]) => {
    if (r >= 0 && r < ROWS && c >= 0 && c < COLS) {
      matrix[r][c] = color
    }
  })
}

// 消行：返回 { newMatrix, linesCleared }
export function clearLines(matrix) {
  const newMatrix = matrix.filter(row => row.some(cell => cell === null))
  const linesCleared = ROWS - newMatrix.length
  // 顶部补空行
  while (newMatrix.length < ROWS) {
    newMatrix.unshift(Array(COLS).fill(null))
  }
  return { newMatrix, linesCleared }
}

// 检测游戏结束（顶部有方块）
export function isGameOver(matrix) {
  return matrix[0].some(cell => cell !== null) || matrix[1].some(cell => cell !== null)
}

// 获取幽灵方块位置（硬下落预览）
export function getGhostRow(matrix, key, rotation, row, col) {
  let ghostRow = row
  while (!hasCollision(matrix, key, rotation, ghostRow + 1, col)) {
    ghostRow++
  }
  return ghostRow
}
