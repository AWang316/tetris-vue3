import { reactive } from 'vue'
import { CONFIG } from './config.js'
import { PIECES, nextPieceKey, getCells } from './pieces.js'
import { createMatrix, hasCollision, lockPiece, clearLines, isGameOver, getGhostRow } from './matrix.js'
import { calcScore, calcLevel, getSpeed, loadBest, saveBest } from './utils.js'

const { COLS, SOFT_DROP_SCORE, HARD_DROP_SCORE } = CONFIG

// 响应式游戏状态（供 Vue 组件直接使用）
export const state = reactive({
  matrix:     createMatrix(),
  score:      0,
  best:       loadBest(),
  lines:      0,
  level:      0,
  status:     'idle',   // idle | playing | paused | over
  current:    null,     // { key, rotation, row, col, color }
  next:       null,
  hold:       null,
  canHold:    true,
  ghostRow:   0,
  // 消行闪烁行索引（动画用）
  flashLines: [],
})

let dropTimer  = null
let lockTimer  = null

// ── 公开 API ──────────────────────────────────────────────

export function startGame() {
  state.matrix     = createMatrix()
  state.score      = 0
  state.lines      = 0
  state.level      = 0
  state.status     = 'playing'
  state.hold       = null
  state.canHold    = true
  state.flashLines = []
  state.next       = spawnPiece()
  spawnNext()
  scheduleDrop()
}

export function pauseGame() {
  if (state.status !== 'playing') return
  state.status = 'paused'
  clearDrop()
}

export function resumeGame() {
  if (state.status !== 'paused') return
  state.status = 'playing'
  scheduleDrop()
}

export function togglePause() {
  state.status === 'playing' ? pauseGame() : resumeGame()
}

// 移动：dir = -1(左) | 1(右)
export function moveH(dir) {
  if (!canAct()) return
  const { key, rotation, row, col } = state.current
  if (!hasCollision(state.matrix, key, rotation, row, col + dir)) {
    state.current.col += dir
    updateGhost()
  }
}

// 软下落（每次下移 1 格）
export function softDrop() {
  if (!canAct()) return
  if (!tryMoveDown()) {
    lockCurrent()
  } else {
    state.score += SOFT_DROP_SCORE
  }
}

// 硬下落（直接落底）
export function hardDrop() {
  if (!canAct()) return
  const dist = state.ghostRow - state.current.row
  state.current.row = state.ghostRow
  state.score += dist * HARD_DROP_SCORE
  lockCurrent()
}

// 旋转：dir = 1(顺时针) | -1(逆时针)
export function rotate(dir = 1) {
  if (!canAct()) return
  const { key, rotation, row, col } = state.current
  const newRot = (rotation + dir + 4) % 4
  // Wall kick：尝试原位、左移、右移、上移
  const kicks = [[0,0],[0,-1],[0,1],[0,-2],[0,2],[-1,0]]
  for (const [dr, dc] of kicks) {
    if (!hasCollision(state.matrix, key, newRot, row + dr, col + dc)) {
      state.current.rotation = newRot
      state.current.row += dr
      state.current.col += dc
      updateGhost()
      return
    }
  }
}

// Hold 暂存
export function holdPiece() {
  if (!canAct() || !state.canHold) return
  const cur = state.current.key
  if (state.hold) {
    state.current = makePiece(state.hold)
    state.hold    = cur
  } else {
    state.hold    = cur
    spawnNext()
  }
  state.canHold = false
  updateGhost()
}

// ── 内部函数 ──────────────────────────────────────────────

function canAct() {
  return state.status === 'playing' && state.current !== null
}

function spawnPiece() {
  const key = nextPieceKey()
  return makePiece(key)
}

function makePiece(key) {
  return {
    key,
    color:    PIECES[key].color,
    rotation: 0,
    row:      0,
    col:      Math.floor((COLS - 4) / 2),
  }
}

function spawnNext() {
  state.current = state.next || spawnPiece()
  state.next    = spawnPiece()
  updateGhost()

  if (hasCollision(state.matrix, state.current.key, state.current.rotation,
      state.current.row, state.current.col)) {
    endGame()
  }
}

function tryMoveDown() {
  const { key, rotation, row, col } = state.current
  if (!hasCollision(state.matrix, key, rotation, row + 1, col)) {
    state.current.row++
    updateGhost()
    return true
  }
  return false
}

function scheduleDrop() {
  clearDrop()
  dropTimer = setInterval(() => {
    if (state.status !== 'playing') return
    if (!tryMoveDown()) lockCurrent()
  }, getSpeed(state.level))
}

function clearDrop() {
  if (dropTimer) { clearInterval(dropTimer); dropTimer = null }
  if (lockTimer) { clearTimeout(lockTimer);  lockTimer = null }
}

async function lockCurrent() {
  clearDrop()
  const { key, rotation, row, col, color } = state.current
  lockPiece(state.matrix, key, rotation, row, col, color)

  // 消行
  const fullRows = state.matrix.reduce((acc, r, i) =>
    r.every(c => c !== null) ? [...acc, i] : acc, [])

  if (fullRows.length) {
    state.flashLines = fullRows
    await delay(180)
    state.flashLines = []
    const { newMatrix, linesCleared } = clearLines(state.matrix)
    state.matrix  = newMatrix
    state.lines  += linesCleared
    state.score  += calcScore(linesCleared, state.level)
    state.level   = calcLevel(state.lines)
    if (state.score > state.best) {
      state.best = state.score
      saveBest(state.score)
    }
  }

  state.canHold = true
  spawnNext()
  if (state.status === 'playing') scheduleDrop()
}

function updateGhost() {
  if (!state.current) return
  const { key, rotation, row, col } = state.current
  state.ghostRow = getGhostRow(state.matrix, key, rotation, row, col)
}

function endGame() {
  clearDrop()
  state.status  = 'over'
  state.current = null
}

function delay(ms) {
  return new Promise(r => setTimeout(r, ms))
}
