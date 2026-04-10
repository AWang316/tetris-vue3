<template>
  <div class="preview-box">
    <div class="label">{{ label }}</div>
    <canvas ref="canvasRef" :width="SIZE * 4" :height="SIZE * 4" class="preview-canvas" />
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import { PIECES, getCells } from '@/core/pieces.js'

const props = defineProps({
  pieceKey: { type: String, default: null },
  label:    { type: String, default: 'NEXT' }
})

const SIZE = 24
const canvasRef = ref(null)

function draw() {
  const canvas = canvasRef.value
  if (!canvas) return
  const ctx = canvas.getContext('2d')
  ctx.clearRect(0, 0, canvas.width, canvas.height)
  if (!props.pieceKey) return

  const piece = PIECES[props.pieceKey]
  const cells = getCells(props.pieceKey, 0, 0, 0)

  // 居中偏移
  const minC = Math.min(...cells.map(([,c]) => c))
  const maxC = Math.max(...cells.map(([,c]) => c))
  const minR = Math.min(...cells.map(([r]) => r))
  const maxR = Math.max(...cells.map(([r]) => r))
  const offC = Math.floor((4 - (maxC - minC + 1)) / 2) - minC
  const offR = Math.floor((4 - (maxR - minR + 1)) / 2) - minR

  cells.forEach(([r, c]) => {
    const x = (c + offC) * SIZE, y = (r + offR) * SIZE
    ctx.fillStyle = piece.color
    ctx.fillRect(x + 1, y + 1, SIZE - 2, SIZE - 2)
    ctx.fillStyle = 'rgba(255,255,255,0.3)'
    ctx.fillRect(x + 2, y + 2, SIZE - 4, 4)
  })
}

onMounted(draw)
watch(() => props.pieceKey, draw)
</script>

<style lang="less" scoped>
.preview-box {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;

  .label {
    font-size: 11px;
    letter-spacing: 2px;
    opacity: 0.6;
    color: #fff;
  }

  .preview-canvas {
    width: 80px;
    height: 80px;
    background: rgba(0,0,0,0.25);
    border-radius: 6px;
    border: 1px solid rgba(255,255,255,0.1);
  }
}
</style>
