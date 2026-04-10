<template>
  <canvas ref="canvasRef" class="game-canvas" />
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch, watchEffect } from 'vue'
import { state } from '@/core/game.js'
import { getCells } from '@/core/pieces.js'
import { CONFIG } from '@/core/config.js'

const { COLS, ROWS, CELL_SIZE } = CONFIG
const W = COLS * CELL_SIZE
const H = ROWS * CELL_SIZE

const canvasRef = ref(null)
let ctx = null
let rafId = null

onMounted(() => {
  const canvas = canvasRef.value
  canvas.width  = W
  canvas.height = H
  ctx = canvas.getContext('2d')
  rafId = requestAnimationFrame(loop)
})

onUnmounted(() => cancelAnimationFrame(rafId))

function loop() {
  draw()
  rafId = requestAnimationFrame(loop)
}

function draw() {
  ctx.clearRect(0, 0, W, H)
  drawBg()
  drawMatrix()
  drawGhost()
  drawCurrent()
  drawFlash()
}

// 网格背景
function drawBg() {
  ctx.strokeStyle = 'rgba(255,255,255,0.04)'
  ctx.lineWidth = 0.5
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      ctx.strokeRect(c * CELL_SIZE, r * CELL_SIZE, CELL_SIZE, CELL_SIZE)
    }
  }
}

// 已锁定方块
function drawMatrix() {
  state.matrix.forEach((row, r) => {
    row.forEach((color, c) => {
      if (color) drawCell(r, c, color)
    })
  })
}

// 幽灵方块
function drawGhost() {
  const cur = state.current
  if (!cur) return
  const cells = getCells(cur.key, cur.rotation, state.ghostRow, cur.col)
  cells.forEach(([r, c]) => {
    ctx.strokeStyle = cur.color
    ctx.lineWidth = 1.5
    ctx.strokeRect(c * CELL_SIZE + 2, r * CELL_SIZE + 2, CELL_SIZE - 4, CELL_SIZE - 4)
  })
}

// 当前活动方块
function drawCurrent() {
  const cur = state.current
  if (!cur) return
  const cells = getCells(cur.key, cur.rotation, cur.row, cur.col)
  cells.forEach(([r, c]) => drawCell(r, c, cur.color))
}

// 消行闪烁
function drawFlash() {
  if (!state.flashLines.length) return
  ctx.fillStyle = 'rgba(255,255,255,0.55)'
  state.flashLines.forEach(r => {
    ctx.fillRect(0, r * CELL_SIZE, W, CELL_SIZE)
  })
}

// 绘制单格（带高光和阴影）
function drawCell(r, c, color) {
  const x = c * CELL_SIZE, y = r * CELL_SIZE, s = CELL_SIZE
  ctx.fillStyle = color
  ctx.fillRect(x + 1, y + 1, s - 2, s - 2)
  // 高光
  ctx.fillStyle = 'rgba(255,255,255,0.3)'
  ctx.fillRect(x + 2, y + 2, s - 4, 4)
  ctx.fillRect(x + 2, y + 2, 4, s - 4)
  // 阴影
  ctx.fillStyle = 'rgba(0,0,0,0.25)'
  ctx.fillRect(x + s - 5, y + 2, 3, s - 4)
  ctx.fillRect(x + 2, y + s - 5, s - 4, 3)
}
</script>

<style lang="less" scoped>
.game-canvas {
  display: block;
  border: 2px solid rgba(255, 255, 255, 0.15);
  border-radius: 4px;
  width: 100%;
  max-width: 300px;
  height: auto;
  aspect-ratio: 10 / 20;

  @media (max-width: 520px) {
    max-width: unset;
    max-height: 100%;
    width: auto;
    height: 100%;
  }
}
</style>
