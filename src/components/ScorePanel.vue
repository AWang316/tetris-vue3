<template>
  <div class="score-panel">
    <div class="item" v-for="item in items" :key="item.label">
      <span class="label">{{ item.label }}</span>
      <span class="value" :class="item.cls">{{ item.value }}</span>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { state } from '@/core/game.js'

const items = computed(() => [
  { label: 'SCORE', value: state.score, cls: 'gold' },
  { label: 'BEST',  value: state.best,  cls: '' },
  { label: 'LEVEL', value: state.level + 1, cls: '' },
  { label: 'LINES', value: state.lines, cls: '' },
])
</script>

<style lang="less" scoped>
.score-panel {
  display: flex;
  flex-direction: column;
  gap: 14px;
  color: #fff;

  @media (max-width: 520px) {
    flex-direction: row;
    gap: 12px;
    flex-wrap: wrap;
  }
}

.item {
  display: flex;
  flex-direction: column;
  gap: 2px;

  .label {
    font-size: 10px;
    letter-spacing: 2px;
    opacity: 0.55;
  }

  .value {
    font-size: 22px;
    font-weight: 800;
    font-variant-numeric: tabular-nums;

    &.gold { color: #F0D000; }

    @media (max-width: 520px) {
      font-size: 16px;
    }
  }
}
</style>
