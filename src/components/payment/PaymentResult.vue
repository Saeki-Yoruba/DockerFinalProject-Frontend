<template>
    <main class="container my-5">
        <div class="row justify-content-center">
            <div class="col-12 col-md-8 col-lg-7">
                <!-- 標題 -->
                <div class="text-center mb-4">
                    <h1 class="h4 mb-1">付款結果</h1>
                </div>

                <!-- 狀態卡片 -->
                <div class="card shadow-sm">
                    <div class="card-body p-4">
                        <!-- 載入中 -->
                        <div v-if="loading" class="text-center py-4">
                            <div class="spinner-border" role="status" />
                            <p class="mt-3 mb-0 text-muted">確認付款結果中，請稍候…</p>
                            <p class="small text-muted" v-if="polling">（系統將自動更新結果）</p>
                        </div>

                        <!-- 結果 -->
                        <template v-else>
                            <!-- 成功 -->
                            <div v-if="uiStatus === 'success'" class="text-center">
                                <div class="text-success mb-2">
                                    <i class="fa-solid fa-circle-check fa-3x"></i>
                                </div>
                                <h2 class="h5 mb-2 fs-4">付款成功</h2>
                                <p class="fw-bold mb-1">
                                    訂單編號 <strong style="color: #1f78c5;">{{ groupId }}</strong>
                                </p>
                                <p class="fw-bold">已完成付款 NT$ {{ amount }}</p>
                            </div>

                            <!-- 失敗 -->
                            <div v-else-if="uiStatus === 'fail'" class="text-center">
                                <div class="text-danger mb-2">
                                    <i class="fa-solid fa-circle-xmark fa-3x"></i>
                                </div>
                                <h2 class="h5 mb-1">付款未完成</h2>
                                <p class="text-muted mb-0">
                                    交易失敗或已取消，您可以回到群組訂單重新嘗試付款。
                                </p>
                            </div>

                            <!-- 處理中 -->
                            <div v-else class="text-center">
                                <div class="text-warning mb-2">
                                    <i class="fa-solid fa-circle-exclamation fa-3x"></i>
                                </div>
                                <h2 class="h5 mb-1">付款處理中</h2>
                                <p class="text-muted mb-0">
                                    金流尚未回報最終結果，請稍候或稍後再查看。
                                </p>
                            </div>
                        </template>

                        <!-- 群組明細（展開/收合） -->
                        <div class="mt-3 d-flex justify-content-center">
                            <div class="summary-card">
                                <button
                                    class="btn-toggle-detail w-100 d-flex justify-content-between align-items-center"
                                    type="button" @click="showDetail = !showDetail">
                                    <span class="fw-bold fs-5">查看群組消費小計</span>
                                    <i :class="showDetail ? 'fa fa-chevron-up' : 'fa fa-chevron-down'"></i>
                                </button>

                                <transition name="fade">
                                    <div v-show="showDetail" class="table-responsive mt-2">
                                        <table class="table table-sm align-middle mb-0">
                                            <tbody>
                                                <tr>
                                                    <th>用戶</th>
                                                    <th class="text-end">金額</th>
                                                </tr>
                                                <tr v-for="u in userSpending" :key="u.nickname">
                                                    <td>{{ u.nickname }}</td>
                                                    <td class="text-end">NT$ {{ u.totalSpent }}</td>
                                                </tr>
                                            </tbody>
                                        </table>
                                    </div>
                                </transition>
                            </div>
                        </div>

                        <!-- 動作區 -->
                        <div class="d-flex flex-column flex-sm-row justify-content-center gap-2 mt-4">
                            <RouterLink to="/" class="btn btn-outline-primary">
                                回首頁
                            </RouterLink>
                        </div>

                        <!-- 附註 -->
                        <p class="text-center text-muted small mt-3 mb-0 notice-text">
                            付款成功未更新？請刷新頁面或稍後再試。
                        </p>
                    </div>
                </div>
            </div>
        </div>
    </main>
</template>

<script setup>
import { onMounted, onBeforeUnmount, ref, computed } from 'vue'
import { useRoute, RouterLink } from 'vue-router'
import api from '@/plugins/axios'

const route = useRoute()

// 付款脈絡（由 PaymentCheckout 存進 sessionStorage）
const ctx = (() => {
    try {
        return JSON.parse(sessionStorage.getItem('paymentContext') || '{}')
    } catch {
        return {}
    }
})()

const groupId = route.query.groupId || ctx.groupId || ''
const amount = ctx.finalAmount || sessionStorage.getItem('lastPaymentAmount') || 0
const merchantTradeNo = ctx.merchantTradeNo || route.query.merchantTradeNo || ''
const showDetail = ref(false)
const userSpending = ref([])

// 狀態
const loading = ref(true)
const verifiedStatus = ref(route.query.status || 'PENDING') // 預設狀態改為PENDING
// const amount = ref(0) // 從API取得金額 
const polling = ref(false)
const paymentDetail = ref({})
let pollTimer = null
let pollCount = 0

// UI 對應
const uiStatus = computed(() => {
    const s = (verifiedStatus.value || '').toUpperCase()
    console.log('當前狀態判斷:', s) // 加入這行調試
    if (s === 'SUCCESS' || s === 'PAID' || s === 'AUTHORIZED') return 'success'
    if (s === 'FAIL' || s === 'FAILED' || s === 'CANCEL' || s === 'CANCELED') return 'fail'
    return 'pending'
})

// 真實的付款狀態查詢
async function verifyFromServer() {
    try {
        if (!merchantTradeNo && !groupId) {
            console.warn('無交易編號或群組ID，無法查詢付款狀態')
            verifiedStatus.value = 'ERROR'
            return
        }

        let apiUrl = ''
        if (merchantTradeNo) {
            apiUrl = `/payment/status/${merchantTradeNo}`
        } else if (groupId) {
            apiUrl = `/payment/status/group/${groupId}`
        }

        console.log('調用付款狀態API:', apiUrl)

        // 使用你們的API格式
        const res = await api.get(apiUrl)
        const detail = res.data

        console.log('API回應:', detail)
        console.log('設定狀態為:', detail.tradeStatus)

        paymentDetail.value = detail
        verifiedStatus.value = detail.tradeStatus || 'PENDING'

        console.log('當前verifiedStatus:', verifiedStatus.value)

    } catch (e) {
        console.error('查詢付款狀態失敗:', e)
        // 保持原有狀態不變，不要設為ERROR
    } finally {
        loading.value = false
    }
}

// 在 verifyFromServer() 裡面，如果 groupId 存在，可以順便查群組消費明細
async function fetchGroupSummary() {
    if (!groupId) return
    try {
        const res = await api.get(`/customer/order/${groupId}/checkout`)
        userSpending.value = res.data || []
    } catch (e) {
        console.error('查詢群組消費明細失敗:', e)
    }
}

// 輪詢策略
function startPollingIfNeeded() {
    if (uiStatus.value !== 'pending') return
    polling.value = true
    pollTimer = setInterval(async () => {
        pollCount += 1
        await verifyFromServer()
        if (uiStatus.value !== 'pending' || pollCount >= 15) {
            stopPolling()
        }
    }, 3000)
}

function stopPolling() {
    polling.value = false
    if (pollTimer) {
        clearInterval(pollTimer)
        pollTimer = null
    }
}

onMounted(async () => {
    await verifyFromServer()
    await fetchGroupSummary()
    startPollingIfNeeded()
})
onBeforeUnmount(stopPolling)
</script>

<style scoped>
.fade-enter-active,
.fade-leave-active {
    transition: opacity .2s;
}

.fade-enter-from,
.fade-leave-to {
    opacity: 0;
}

.summary-card {
    width: 360px;
}

.summary-title {
    font-size: 1.2rem;
}

.notice-text {
    font-size: 0.7rem;
    line-height: 1.2;
    color: #6c757d;
}

.btn-toggle-detail {
    background: none;
    border: none;
    border-bottom: 1px solid #dee2e6;
    padding: 0.75rem 0;
    cursor: pointer;
}

.btn-toggle-detail:hover {
    color: #0d6efd;
    border-bottom-color: #0d6efd;
}

.btn-toggle-detail:focus {
    outline: none;
    box-shadow: none;
}

@media (max-width: 575.98px) {
    .card-body {
        padding: 1rem 1rem 1.25rem;
    }

    .summary-card {
        width: 250px;
    }

    .btn-primary {
        margin-top: 1rem;
    }
}
</style>
