import router from './index'
import { useSessionStore } from '@/stores/session'

router.beforeEach((to) => {
    const session = useSessionStore()
    // 只限制會用到點餐上下文的頁
    const needContext = ['/menu', '/cart', '/checkout'].includes(to.path)
    if (needContext && !session.hasContext) {
        return { path: '/scan' } // 引導回掃碼進入頁
    }
    return true
})