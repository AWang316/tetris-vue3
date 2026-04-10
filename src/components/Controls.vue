<template>
  <div class="controls">
    <!-- 上排：旋转 + Hold -->
    <div class="row top-row">
      <button class="ctrl-btn" @touchstart.prevent="onHold" @mousedown="onHold">
        <span>HOLD</span>
      </button>
      <button class="ctrl-btn rotate" @touchstart.prevent="onRotate" @mousedown="onRotate">
        <span>↻</span>
      </button>
    </div>
    <!-- 下排：方向 + 硬下落 -->
    <div class="row dir-row">
      <button class="ctrl-btn" @touchstart.prevent="onLeft"  @mousedown="onLeft">◀</button>
      <button class="ctrl-btn hard" @touchstart.prevent="onHard" @mousedown="onHard">▼▼</button>
      <button class="ctrl-btn" @touchstart.prevent="onRight" @mousedown="onRight">▶</button>
    </div>
    <!-- 软下落长按 -->
    <div class="row">
      <button
        class="ctrl-btn soft wide"
        @touchstart.prevent="startSoft"
        @touchend.prevent="stopSoft"
        @mousedown="startSoft"
        @mouseup="stopSoft"
        @mouseleave="stopSoft"
      >▼</button>
    </div>
  </div>
</template>

<script setup>
import { moveH, softDrop, hardDrop, rotate, holdPiece } from '@/core/game.js'

let softTimer = null

function onLeft()   { moveH(-1) }
function onRight()  { moveH(1) }
function onRotate() { rotate(1) }
function onHard()   { hardDrop() }
function onHold()   { holdPiece() }

function startSoft() {
  softDrop()
  softTimer = setInterval(softDrop, 80)
}
function stopSoft() {
  clearInterval(softTimer)
  softTimer = null
}
</script>

<style lang="less" scoped>
.controls {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 4px 0;
}

.row {
  display: flex;
  justify-content: center;
  gap: 8px;
}

.ctrl-btn {
  width: 52px;
  height: 40px;
  border: none;
  border-radius: 10px;
  background: rgba(255,255,255,0.15);
  color: #fff;
  font-size: 16px;
  font-weight: bold;
  cursor: pointer;
  transition: transform 0.1s, background 0.1s;
  -webkit-tap-highlight-color: transparent;
  user-select: none;

  &:active { transform: scale(0.9); background: rgba(255,255,255,0.28); }

  &.rotate { font-size: 20px; }
  &.hard   { background: rgba(255, 100, 100, 0.3); }
  &.soft   { background: rgba(100, 200, 255, 0.2); }
  &.wide   { width: 120px; }

  span { pointer-events: none; }
}
</style>
