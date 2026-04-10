<template>
  <div class="game-page">

    <!-- 侧边栏左：Hold + 分数 -->
    <aside class="side left">
      <NextPiece :pieceKey="state.hold" label="HOLD" />
      <ScorePanel />
    </aside>

    <!-- 主画布区 -->
    <div class="canvas-wrap" @touchstart.stop="onTouchStart" @touchend.stop="onTouchEnd">
      <GameCanvas />

      <!-- 遮罩：idle / paused / over -->
      <transition name="overlay">
        <div class="overlay" v-if="state.status !== 'playing'">
          <template v-if="state.status === 'idle'">
            <div class="ov-title">TETRIS</div>
            <button class="ov-btn primary" @click="startGame">开始游戏</button>
          </template>
          <template v-else-if="state.status === 'paused'">
            <div class="ov-title">暂停</div>
            <button class="ov-btn primary" @click="resumeGame">继续</button>
            <button class="ov-btn" @click="startGame">重新开始</button>
          </template>
          <template v-else-if="state.status === 'over'">
            <div class="ov-title">GAME OVER</div>
            <div class="ov-score">得分 {{ state.score }}</div>
            <button class="ov-btn primary" @click="startGame">再来一局</button>
          </template>
        </div>
      </transition>
    </div>

    <!-- 侧边栏右：Next + 操作按钮 -->
    <aside class="side right">
      <NextPiece :pieceKey="state.next?.key" label="NEXT" />
      <div class="action-btns">
        <button class="act-btn" @click="handlePause" v-if="state.status === 'playing'">暂停</button>
        <button class="act-btn" @click="resumeGame"  v-if="state.status === 'paused'">继续</button>
        <button class="act-btn danger" @click="startGame">重置</button>
      </div>
    </aside>

    <!-- H5 触控按钮（移动端显示） -->
    <div class="mobile-controls">
      <div class="mobile-action-btns">
        <button class="act-btn" @click="handlePause" v-if="state.status === 'playing'">暂停</button>
        <button class="act-btn" @click="resumeGame"  v-if="state.status === 'paused'">继续</button>
        <button class="act-btn danger" @click="startGame">重置</button>
      </div>
      <Controls />
    </div>

  </div>
</template>

<script setup>
import { onMounted, onUnmounted } from 'vue'
import { state, startGame, pauseGame, resumeGame, togglePause,
         moveH, softDrop, hardDrop, rotate, holdPiece } from '@/core/game.js'
import GameCanvas from '@/components/GameCanvas.vue'
import NextPiece  from '@/components/NextPiece.vue'
import ScorePanel from '@/components/ScorePanel.vue'
import Controls   from '@/components/Controls.vue'

// ── 键盘控制 ──────────────────────────────────────────────
const keyMap = {
  ArrowLeft:  () => moveH(-1),
  ArrowRight: () => moveH(1),
  ArrowDown:  () => softDrop(),
  ArrowUp:    () => rotate(1),
  KeyZ:       () => rotate(-1),
  Space:      () => hardDrop(),
  KeyC:       () => holdPiece(),
  Escape:     () => togglePause(),
  KeyP:       () => togglePause(),
}

let keyRepeat = {}

function onKeyDown(e) {
  const fn = keyMap[e.code]
  if (!fn) return
  e.preventDefault()
  if (keyRepeat[e.code]) return
  fn()
  keyRepeat[e.code] = setInterval(fn, e.code === 'ArrowDown' ? 60 : 120)
}

function onKeyUp(e) {
  clearInterval(keyRepeat[e.code])
  delete keyRepeat[e.code]
}

// ── 触屏滑动控制 ──────────────────────────────────────────
let touchX = 0, touchY = 0

function onTouchStart(e) {
  touchX = e.touches[0].clientX
  touchY = e.touches[0].clientY
}

function onTouchEnd(e) {
  const dx = e.changedTouches[0].clientX - touchX
  const dy = e.changedTouches[0].clientY - touchY
  const absDx = Math.abs(dx), absDy = Math.abs(dy)
  if (absDx < 10 && absDy < 10) { rotate(1); return }
  if (absDx > absDy) {
    dx > 0 ? moveH(1) : moveH(-1)
  } else {
    dy > 0 ? softDrop() : rotate(1)
  }
}

function handlePause() { pauseGame() }

onMounted(() => {
  window.addEventListener('keydown', onKeyDown)
  window.addEventListener('keyup',   onKeyUp)
})
onUnmounted(() => {
  window.removeEventListener('keydown', onKeyDown)
  window.removeEventListener('keyup',   onKeyUp)
  Object.values(keyRepeat).forEach(clearInterval)
})
</script>

<style lang="less" scoped>
.game-page {
  height: 100%;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  gap: 12px;
  padding: 16px 10px 8px;
  box-sizing: border-box;
  overflow: hidden;
  color: #fff;
}

.canvas-wrap {
  position: relative;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.side {
  display: flex;
  flex-direction: column;
  gap: 20px;
  min-width: 80px;
  padding-top: 4px;
}

.action-btns {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.act-btn {
  padding: 8px 0;
  border: none;
  border-radius: 8px;
  background: rgba(255,255,255,0.15);
  color: #fff;
  font-size: 13px;
  cursor: pointer;
  transition: transform 0.1s;
  &:active { transform: scale(0.95); }
  &.danger { background: rgba(255,80,80,0.3); }
}

// 遮罩
.overlay {
  position: absolute;
  inset: 0;
  background: rgba(0,0,0,0.72);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 14px;
  border-radius: 4px;

  .ov-title {
    font-size: 28px;
    font-weight: 900;
    letter-spacing: 4px;
    text-shadow: 0 0 20px rgba(255,255,255,0.5);
  }

  .ov-score { font-size: 16px; opacity: 0.8; }

  .ov-btn {
    padding: 10px 28px;
    border: none;
    border-radius: 50px;
    font-size: 15px;
    font-weight: bold;
    cursor: pointer;
    background: rgba(255,255,255,0.18);
    color: #fff;
    transition: transform 0.12s;
    &:active { transform: scale(0.95); }
    &.primary { background: linear-gradient(135deg, #00CFCF, #0080ff); }
  }
}

.overlay-enter-active, .overlay-leave-active { transition: opacity 0.25s; }
.overlay-enter-from, .overlay-leave-to { opacity: 0; }

// 移动端触控按钮：默认隐藏，小屏显示
.mobile-controls {
  display: none;
  width: 100%;
  background: rgba(0,0,0,0.4);
  padding: 8px 0 12px;
}

.mobile-action-btns {
  display: flex;
  justify-content: center;
  gap: 10px;
  padding: 0 0 8px;
}

@media (max-width: 520px) {
  .game-page {
    flex-direction: column;
    align-items: center;
    padding: 6px 8px 4px;
    gap: 4px;
    height: 100dvh;
    overflow: hidden;
  }

  .side.left {
    flex-direction: row;
    justify-content: space-between;
    align-items: center;
    width: 100%;
    min-width: unset;
    padding: 0 4px;
    flex-shrink: 0;
    gap: 8px;
  }

  .side.right { display: none; }

  .mobile-controls {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
    width: 100%;
    flex-shrink: 0;
    padding: 4px 0;
    background: rgba(0,0,0,0.4);
    border-radius: 10px;
  }

  .mobile-action-btns {
    padding: 0;
  }

  .canvas-wrap {
    flex: 1;
    width: 100%;
    min-height: 0;
    display: flex;
    align-items: center;
    justify-content: center;
  }
}
</style>
