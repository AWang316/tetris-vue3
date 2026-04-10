<template>
  <div class="app-wrap">
    <div class="game-shell">
      <router-view />
    </div>
  </div>
</template>

<style lang="less">
@import '@/assets/styles/global.less';

.app-wrap {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--bg-deep);
}

.game-shell {
  width: 100%;
  height: 100%;
  max-width: 600px;
  max-height: 900px;
  background: var(--bg-shell);
  position: relative;
  overflow: hidden;

  @media (min-width: 640px) {
    border-radius: 20px;
    box-shadow: 0 0 60px rgba(0, 207, 207, 0.15), 0 24px 80px rgba(0,0,0,0.7);
  }
}
</style>
