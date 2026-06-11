// ============================================================
// 路由守卫
// ============================================================

import type { Router } from 'vue-router'

export function setupRouterGuards(router: Router): void {
  router.beforeEach((to, _from, next) => {
    // 设置页面标题
    const title = (to.meta.title as string) ?? 'TalkMemo'
    document.title = `${title} - TalkMemo`
    next()
  })
}
