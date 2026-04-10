import { createRouter, createWebHashHistory } from 'vue-router'
import Game from '@/views/Game.vue'

export default createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/', component: Game },
  ]
})
