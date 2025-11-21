<script setup>
import { ref, onMounted, onUnmounted } from "vue"
import { useToast } from "vue-toastification"
import CashPaymentModal from "@/components/payment/CashPaymentModal.vue"
import api from '@/plugins/axios'

const toast = useToast()
const loading = ref(false)
const submitting = ref(false)
const currentActionId = ref(null) // 目前正在操作的訂單 ID

// 輪詢定時器
const pollingTimer = ref(null)

// 用於追蹤哪些訂單已展開
const expandedOrders = ref(new Set())

// 訂單資料
const grouped = ref({})

// 用於儲存訂單的出餐狀態（前端本地管理）
const orderServedStatus = ref(new Map())

function formatCurrency(n) {
    return new Intl.NumberFormat("zh-TW", { style: "currency", currency: "TWD" }).format(Number(n || 0))
}

// 展開/收合訂單明細
function toggleOrderDetail(orderId) {
    if (expandedOrders.value.has(orderId)) {
        expandedOrders.value.delete(orderId)
    } else {
        expandedOrders.value.add(orderId)
    }
}

// 檢查訂單是否已展開
function isOrderExpanded(orderId) {
    return expandedOrders.value.has(orderId)
}

// 檢查訂單是否已出餐（直接從後端資料判斷）
function isOrderServed(order) {
    // 直接從後端的 done 欄位判斷（後端已經處理好邏輯）
    return order.done === true
}

// 載入活躍訂單
async function loadActiveOrders() {
    try {
        loading.value = true
        const response = await api.get('/qr/active-orders-detail')

        if (response.status >= 200 && response.status < 300) {
            grouped.value = response.data.data
            console.log('載入的訂單資料:', response.data.data)
        } else {
            throw new Error(response.data.message || '載入訂單失敗')
        }
    } catch (error) {
        console.error("載入訂單錯誤:", error)
        handleApiError(error, '載入訂單失敗')
    } finally {
        loading.value = false
    }
}

// 靜默載入（不顯示載入狀態）
async function silentLoadOrders() {
    try {
        const response = await api.get('/qr/active-orders-detail')
        if (response.status >= 200 && response.status < 300) {
            grouped.value = response.data.data
        }
    } catch (error) {
        console.error("靜默載入錯誤:", error)
    }
}

// 啟動輪詢
function startPolling() {
    pollingTimer.value = setInterval(() => {
        if (!submitting.value) { // 操作中時不更新
            silentLoadOrders()
        }
    }, 1000)
}

// 停止輪詢
function stopPolling() {
    if (pollingTimer.value) {
        clearInterval(pollingTimer.value)
        pollingTimer.value = null
    }
}

// 出餐狀態切換
async function toggleOrderStatus(order) {
    const actionText = order.done ? '標記未出餐' : '標記已出餐'

    try {
        submitting.value = true
        currentActionId.value = order.id

        const response = await api.put(`/qr/order/${order.id}/toggle-status`)

        if (response.status >= 200 && response.status < 300) {
            // 更新本地狀態
            order.done = !order.done

            toast.success(response.data.message || `訂單 ${order.orderNo} 已${order.done ? '出餐' : '改為未出餐'}`, {
                timeout: 2000
            })

            console.log(`${actionText}成功`, order.orderNo)
        } else {
            throw new Error(response.data.message || `${actionText}失敗`)
        }

    } catch (error) {
        console.error(`${actionText}失敗`, error)
        handleApiError(error, `${actionText}失敗`)
    } finally {
        submitting.value = false
        currentActionId.value = null
    }
}

// 重新整理
async function refresh() {
    await loadActiveOrders()
    toast.info("已重新整理", { timeout: 1500 })
}

// 收款控制
const payOpen = ref(false)
const payTable = ref("")
const payTotal = ref(0)

function openPay(table, list) {
    payTable.value = table
    payTotal.value = list.reduce((s, o) => s + o.total, 0)
    payOpen.value = true
}

// 處理收款確認（調試版本）
async function onConfirm() {
    console.log('=== 開始收款流程 ===')
    console.log('桌位:', payTable.value)
    console.log('金額:', payTotal.value)

    try {
        submitting.value = true

        const response = await api.post('/qr/payment/table', {
            table: payTable.value,
            total: payTotal.value
        })

        console.log('=== API 回應 ===')
        console.log('HTTP Status:', response.status)
        console.log('Response Data:', response.data)

        // 嚴格檢查成功條件
        const isHttpSuccess = response.status >= 200 && response.status < 300
        const isBusinessSuccess = response.data && response.data.success === true

        console.log('HTTP 成功:', isHttpSuccess)
        console.log('業務邏輯成功:', isBusinessSuccess)

        if (isHttpSuccess && isBusinessSuccess) {
            console.log('=== 收款成功分支 ===')
            payOpen.value = false

            toast.success(response.data.message || "收款完成", {
                timeout: 3000
            })

            setTimeout(async () => {
                await loadActiveOrders()
            }, 500)

            console.log('整桌收款成功', payTable.value)
            return
        }

        console.log('=== 不符合成功條件，當作錯誤處理 ===')
        throw new Error(response.data?.message || '收款處理失敗')

    } catch (error) {
        console.log('=== 錯誤處理分支 ===')
        console.log('錯誤類型:', error.constructor.name)
        console.log('錯誤訊息:', error.message)

        if (error.response) {
            console.log('HTTP 錯誤狀態:', error.response.status)
            console.log('錯誤回應資料:', error.response.data)
        }

        payOpen.value = false

        // 錯誤處理邏輯（同上）
        if (error.response && error.response.data) {
            const errorData = error.response.data

            if (errorData.success === false && errorData.unfinishedOrders) {
                let message = `無法完成收款，還有 ${errorData.totalUnfinished || errorData.unfinishedOrders.length} 筆訂單尚未出餐：\n`

                errorData.unfinishedOrders.forEach((order, index) => {
                    if (index < 3) {
                        message += `• ${order}\n`
                    }
                })

                if (errorData.unfinishedOrders.length > 3) {
                    message += `• 還有 ${errorData.unfinishedOrders.length - 3} 筆...`
                }

                toast.error(message, {
                    timeout: 6000,
                    closeOnClick: false
                })
            } else {
                toast.error(errorData.message || error.message || '收款處理失敗', { timeout: 4000 })
            }
        } else {
            toast.error(error.message || '網路連線錯誤，請稍後再試', { timeout: 4000 })
        }
    } finally {
        submitting.value = false
        console.log('=== 收款流程結束 ===')
    }
}

// 統一錯誤處理（避免重複處理）
function handleApiError(error, defaultMessage, skipToast = false) {
    let errorMessage = defaultMessage

    if (error.response) {
        const status = error.response.status
        const data = error.response.data

        switch (status) {
            case 400:
                errorMessage = data.message || '請求參數錯誤'
                break
            case 404:
                errorMessage = data.message || '找不到指定的訂單'
                break
            case 409:
                errorMessage = data.message || '訂單狀態衝突'
                break
            case 500:
                errorMessage = '伺服器內部錯誤，請稍後再試'
                break
            default:
                errorMessage = data.message || defaultMessage
        }
    } else if (error.request) {
        errorMessage = '網路連線錯誤，請檢查網路狀態'
    }

    if (!skipToast) {
        toast.error(errorMessage)
    }

    return errorMessage
}

// 組件載入時獲取資料
onMounted(() => {
    loadActiveOrders()
    startPolling()
})

// 組件卸載時停止輪詢
onUnmounted(() => {
    stopPolling()
})


</script>

<template>
    <div class="merchant-dark p-3">
        <!-- Header -->
        <header class="d-flex align-items-center justify-content-between mb-3 topbar flex-wrap gap-2">
            <h2 class="h5 mb-0">現時段訂單（所有桌位）</h2>
            <button class="btn btn-outline-light btn-sm" @click="refresh">重新整理</button>
        </header>

        <!-- 內容 -->
        <div v-if="loading" class="text-center py-5">載入中…</div>

        <div v-else>
            <div v-if="Object.keys(grouped).length === 0" class="text-center py-5">
                此時段沒有任何內用訂單
            </div>

            <div v-for="(list, table) in grouped" :key="table" class="mb-4">
                <div class="table-title">桌位：{{ table }}</div>
                <div class="table-responsive">
                    <table class="table table-dark align-middle product-table">
                        <thead>
                            <tr>
                                <th style="width: 40px"></th>
                                <th style="width: 140px">訂單編號</th>
                                <th style="width: 120px" class="text-end">金額</th>
                                <th style="width: 120px">狀態</th>
                                <th style="width: 180px">建立時間</th>
                                <th style="width: 160px" class="text-center"></th>
                                <th style="width: 160px" class="text-center">
                                    <button class="btn btn-success btn-sm" @click="openPay(table, list)">整桌收款</button>
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            <template v-for="o in list" :key="o.id">
                                <!-- 主要訂單行 -->
                                <tr class="order-row">
                                    <td class="text-center">
                                        <button class="btn btn-sm btn-outline-secondary expand-btn"
                                            @click="toggleOrderDetail(o.id)"
                                            :title="isOrderExpanded(o.id) ? '收合明細' : '展開明細'">
                                            <i class="fas"
                                                :class="isOrderExpanded(o.id) ? 'fa-chevron-down' : 'fa-chevron-right'"></i>
                                        </button>
                                    </td>
                                    <td class="fw-semibold order-number" @click="toggleOrderDetail(o.id)">
                                        {{ o.orderNo }}
                                    </td>
                                    <td class="text-end text-info fw-bold">{{ formatCurrency(o.total) }}</td>
                                    <td>
                                        <span class="badge" :class="o.done ? 'bg-success' : 'bg-warning text-dark'">
                                            {{ o.done ? "已出餐" : "未完成" }}
                                        </span>
                                    </td>
                                    <td class="small">{{ o.createdAt }}</td>
                                    <td class="text-center">
                                        <button class="btn btn-sm"
                                            :class="o.done ? 'btn-outline-warning' : 'btn-outline-success'"
                                            :disabled="submitting && currentActionId === o.id"
                                            @click="toggleOrderStatus(o)">
                                            <i :class="o.done ? 'fa fa-undo me-1' : 'fa fa-check me-1'"></i>
                                            {{ submitting && currentActionId === o.id ? '處理中...' : (o.done ? '改為未出餐' :
                                                '標記出餐') }}
                                        </button>
                                    </td>
                                    <td></td>
                                </tr>

                                <!-- 訂單明細行 -->
                                <tr v-if="isOrderExpanded(o.id)" class="order-detail-row">
                                    <td colspan="7" class="p-0">
                                        <div class="order-details">
                                            <div class="detail-content">
                                                <table class="table table-sm table-borderless mb-0">
                                                    <thead>
                                                        <tr class="detail-table-header">
                                                            <th style="width: 35%">商品名稱</th>
                                                            <th style="width: 10%" class="text-center">數量</th>
                                                            <th style="width: 15%" class="text-end">單價</th>
                                                            <th style="width: 15%" class="text-end">小計</th>
                                                            <th style="width: 25%">備註</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        <tr v-for="item in o.orderItems" :key="item.id"
                                                            class="detail-item">
                                                            <td class="product-name">{{ item.productName }}</td>
                                                            <td class="text-center quantity">{{ item.quantity }}</td>
                                                            <td class="text-end unit-price">{{
                                                                formatCurrency(item.unitPrice) }}</td>
                                                            <td class="text-end subtotal fw-bold">{{
                                                                formatCurrency(item.subtotal) }}</td>
                                                            <td class="product-note">
                                                                <div v-if="item.note" class="item-note">
                                                                    <i class="fas fa-sticky-note me-1"></i>
                                                                    <span>{{ item.note }}</span>
                                                                </div>
                                                                <span v-else class="text-muted small">—</span>
                                                            </td>
                                                        </tr>
                                                    </tbody>
                                                    <tfoot>
                                                        <tr class="detail-total">
                                                            <td colspan="4" class="text-end fw-bold">總計：</td>
                                                            <td class="text-end fw-bold text-info">{{
                                                                formatCurrency(o.total) }}</td>
                                                        </tr>
                                                    </tfoot>
                                                </table>
                                            </div>
                                        </div>
                                    </td>
                                </tr>
                            </template>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>

        <!-- 收款 Modal -->
        <CashPaymentModal v-if="payOpen" :open="payOpen" :table="payTable" :total="payTotal" @close="payOpen = false"
            @confirm="onConfirm" />
    </div>
</template>

<style scoped>
.product-table {
    border-collapse: separate;
    border-spacing: 0 8px;
}

.product-table thead th {
    background: #1f2937;
    border: none;
    font-weight: 600;
    color: #cbd5e1;
}

.product-table tbody tr.order-row {
    background: #111827;
    transition: background .2s;
}

.product-table tbody tr.order-row:hover {
    background: #1e293b;
}

.product-table td {
    border: none;
    vertical-align: middle;
}

.table-title {
    font-weight: 700;
    margin: 8px 0;
    padding-left: 6px;
    border-left: 3px solid #3b82f6;
}

/* 展開/收合按鈕樣式 */
.expand-btn {
    border: none;
    background: transparent;
    color: #94a3b8;
    width: 24px;
    height: 24px;
    padding: 0;
    display: flex;
    align-items: center;
    justify-content: center;
}

.expand-btn:hover {
    background: #374151;
    color: #e2e8f0;
}

.order-number {
    cursor: pointer;
    transition: color 0.2s;
}

.order-number:hover {
    color: #60a5fa;
}

/* 訂單明細樣式 */
.order-detail-row {
    background: #0f172a !important;
}

.order-details {
    margin: 0;
}

.detail-content {
    padding: 0;
    background: #111827;
}

.detail-content .table {
    border-collapse: separate;
    border-spacing: 0 8px;
    margin-bottom: 0;
    background: transparent !important;
}

.detail-table-header th {
    background: #1f2937 !important;
    color: #cbd5e1;
    font-weight: 600;
    border: none;
    padding: 12px;
}

.detail-item {
    background: #111827 !important;
    transition: background .2s;
}

.detail-item:hover {
    background: #1e293b !important;
}

.detail-item td {
    border: none !important;
    vertical-align: middle;
    padding: 12px;
    color: #e5e7eb !important;
    background: #111827 !important;
}

.product-name {
    font-weight: 500;
}

.quantity {
    color: #fbbf24;
    font-weight: 600;
}

.unit-price {
    color: #94a3b8;
}

.subtotal {
    color: #60a5fa;
}

.product-note {
    padding: 8px 12px;
}

.item-note {
    display: flex;
    align-items: center;
    background: #374151;
    padding: 4px 8px;
    border-radius: 4px;
    border-left: 2px solid #f59e0b;
    font-size: 0.875rem;
}

.item-note i {
    color: #f59e0b;
    font-size: 0.75rem;
    flex-shrink: 0;
}

.item-note span {
    color: #fbbf24;
    font-weight: 500;
    word-break: break-word;
}

.detail-total {
    background: #1f2937 !important;
}

.detail-total td {
    padding: 12px;
    border: none !important;
    color: #e5e7eb !important;
    background: #1f2937 !important;
}

.detail-total .text-info {
    color: #60a5fa !important;
    font-size: 1.1rem;
}

/* 響應式調整 */
@media (max-width: 768px) {
    .detail-content .table {
        border-spacing: 0 4px;
    }

    .detail-table-header th,
    .detail-item td,
    .detail-total td {
        padding: 8px;
        font-size: 0.875rem;
    }
}
</style>