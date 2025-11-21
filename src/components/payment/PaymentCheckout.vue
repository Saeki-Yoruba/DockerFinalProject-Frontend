<template>
    <main class="container my-4">
        <h1 class="h4 text-center mb-3">付款</h1>
        <p class="text-center text-muted mb-4">
            請確認欲支付的訂單與金額，並選擇支付方式
        </p>

        <div class="row justify-content-center">
            <div class="col-12 col-lg-8">
                <div class="card shadow-sm">
                    <div class="card-body p-4">
                        <!-- 載入中 -->
                        <div v-if="loading" class="text-center py-4">
                            <div class="spinner-border"></div>
                            <div class="text-muted mt-2">載入中…</div>
                        </div>

                        <!-- 主要內容 -->
                        <template v-else>
                            <!-- 摘要 -->
                            <div class="mb-3">
                                <div class="d-flex justify-content-between">
                                    <div class="text-muted">群組編號</div>
                                    <div class="fw-semibold">{{ summary.groupId }}</div>
                                </div>
                                <div class="d-flex justify-content-between">
                                    <div class="text-muted">訂單金額</div>
                                    <div class="fw-bold">NT$ {{ summary.totalAmount.toLocaleString() }}</div>
                                </div>
                                
                                <!-- 點數折抵顯示 -->
                                <div v-if="userLoggedIn && pointsToUse > 0" class="d-flex justify-content-between text-success">
                                    <div>點數折抵</div>
                                    <div class="fw-bold">- NT$ {{ pointsToUse.toLocaleString() }}</div>
                                </div>
                                
                                <!-- 實付金額 -->
                                <div class="d-flex justify-content-between border-top pt-2 mt-2">
                                    <div class="text-muted">實付金額</div>
                                    <div class="fw-bold text-primary fs-5">NT$ {{ finalAmount.toLocaleString() }}</div>
                                </div>
                            </div>

                            <hr />

                            <!-- 點數折抵區塊 -->
                            <div v-if="userLoggedIn" class="mb-4">
                                <div class="card bg-light border-success">
                                    <div class="card-body p-3">
                                        <h6 class="card-title text-success mb-3">
                                            <i class="fa-solid fa-coins me-2"></i>點數折抵
                                        </h6>
                                        
                                        <!-- 用戶點數資訊 -->
                                        <div class="d-flex justify-content-between align-items-center mb-3">
                                            <span class="text-muted">目前點數：<strong class="text-dark">{{ userPoints }}</strong> 點</span>
                                            <span class="badge bg-info">1點 = 1元</span>
                                        </div>
                                        
                                        <!-- 點數使用滑桿 -->
                                        <div class="mb-3">
                                            <label class="form-label">使用點數：<strong class="text-success">{{ pointsToUse }}</strong> 點</label>
                                            <input
                                                type="range"
                                                class="form-range"
                                                :min="0"
                                                :max="maxUsablePoints"
                                                v-model="pointsToUse"
                                                @input="calculateDiscount"
                                            />
                                            <div class="d-flex justify-content-between">
                                                <small class="text-muted">0</small>
                                                <small class="text-muted">最多 {{ maxUsablePoints }} 點</small>
                                            </div>
                                        </div>
                                        
                                        <!-- 折抵預覽 -->
                                        <div v-if="pointsToUse > 0" class="alert alert-success py-2 mb-0">
                                            <div class="d-flex justify-content-between align-items-center">
                                                <span>
                                                    <i class="fa-solid fa-sparkles me-1"></i>
                                                    使用 {{ pointsToUse }} 點折抵 NT$ {{ pointsToUse.toLocaleString() }}
                                                </span>
                                                <small class="text-muted">
                                                    實付金額將獲得 {{ newEarnPoints }} 點
                                                </small>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <!-- Guest 用戶提示 -->
                            <div v-else class="mb-4">
                                <div class="alert alert-warning py-2">
                                    <i class="fa-solid fa-info-circle me-2"></i>
                                    登入會員即可使用點數折抵並累積點數！
                                    <button class="btn btn-outline-primary btn-sm ms-2" @click="goToLogin">
                                        立即登入
                                    </button>
                                </div>
                            </div>

                            <!-- 支付方式 -->
                            <div class="mb-3">
                                <label class="form-label fw-semibold">支付方式</label>
                                <div class="row g-2 row-cols-2 row-cols-md-4">
                                    <div v-for="m in methods" :key="m.value" class="col">
                                        <label class="btn w-100"
                                            :class="['btn-outline-secondary', { active: payMethod === m.value }]">
                                            <input type="radio" class="btn-check" :value="m.value"
                                                v-model="payMethod" />
                                            <i :class="m.icon" class="me-1"></i>{{ m.label }}
                                        </label>
                                    </div>
                                </div>
                            </div>

                            <div class="alert alert-info" v-if="payMethod === 'cash'">
                                選擇「現金付款」後，系統會將此群組訂單標記為
                                <strong>待付現金</strong>，由店家於櫃台收款後再完成。
                            </div>

                            <!-- 點數規則說明 -->
                            <div v-if="userLoggedIn" class="mb-3">
                                <div class="card border-0 bg-light">
                                    <div class="card-body p-3">
                                        <h6 class="card-title text-muted mb-2">
                                            <i class="fa-solid fa-gift me-2"></i>點數規則
                                        </h6>
                                        <ul class="list-unstyled mb-0 small text-muted">
                                            <li><i class="fa-solid fa-check text-success me-2"></i>1 點可折抵 1 元</li>
                                            <li><i class="fa-solid fa-check text-success me-2"></i>點數有效期 12 個月</li>
                                            <li><i class="fa-solid fa-check text-success me-2"></i>使用點數後仍可累積新點數</li>
                                        </ul>
                                    </div>
                                </div>
                            </div>

                            <!-- 動作 -->
                            <div class="d-flex justify-content-between">
                                <RouterLink :to="`/group-order/${summary.groupId}`" class="btn btn-outline-secondary">
                                    返回群組訂單
                                </RouterLink>
                                <button class="btn btn-success" :disabled="submitting || !payMethod" @click="goPay">
                                    <span v-if="submitting" class="spinner-border spinner-border-sm me-2"></span>
                                    立即付款 NT$ {{ finalAmount.toLocaleString() }}
                                </button>
                            </div>
                        </template>
                    </div>
                </div>
            </div>
        </div>
    </main>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRouter, RouterLink } from 'vue-router'
import { useCheckoutStore } from '@/stores/checkoutStore'  // 新增
import api from '@/plugins/axios'
const router = useRouter()

// 使用 Pinia stores
const checkoutStore = useCheckoutStore()

const loading = ref(true)
const submitting = ref(false)
const payMethod = ref('ecpay')
const methods = [
    { value: 'ecpay', label: '綠界', icon: 'fa-solid fa-qrcode' },
    // { value: 'linepay', label: 'LINE Pay', icon: 'fa-solid fa-mobile-alt' },
    { value: 'cash', label: '現金付款', icon: 'fa-solid fa-sack-dollar' }
]

// 群組訂單摘要
const summary = ref({ groupId: '', totalAmount: 0, tableInfo: '' })

// 點數相關狀態
const userLoggedIn = ref(false)
const userPoints = ref(0)
const pointsToUse = ref(0)
const maxUsablePoints = ref(0)

// 計算屬性
const finalAmount = computed(() => {
    return Math.max(0, summary.value.totalAmount - pointsToUse.value)
})

const newEarnPoints = computed(() => {
    return Math.floor(finalAmount.value / 10)
})

onMounted(async () => {
    try {
        // 優先從 Pinia store 取得資料
        let groupId = checkoutStore.group?.groupId
        
        // 如果 store 沒有，再嘗試從 sessionStorage
        if (!groupId) {
            console.log('Store 中沒有資料，嘗試從 sessionStorage 讀取')
            const raw = sessionStorage.getItem('checkoutPayload')
            if (raw) {
                const payload = JSON.parse(raw)
                groupId = payload.groupId
                console.log('從 sessionStorage 取得 groupId:', groupId)
            }
        } else {
            console.log('從 Pinia store 取得 groupId:', groupId)
        }
        
        if (!groupId) {
            console.error('找不到 groupId')
            router.replace('/')
            return
        }

        console.log('準備載入群組資料:', groupId)

        // 調用OrderGroup API獲取狀態
        const response = await fetch(`/api/customer/order/${groupId}/status`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
            },
            credentials: 'include'
        })

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${await response.text()}`)
        }

        const orderGroupStatus = await response.json()
        console.log('OrderGroup狀態:', orderGroupStatus)

        // 計算總金額
        let totalAmount = 0
        
        if (orderGroupStatus.submittedOrders && orderGroupStatus.submittedOrders.length > 0) {
            totalAmount = orderGroupStatus.submittedOrders.reduce((sum, order) => {
                return sum + (order.totalAmount || 0)
            }, 0)
        }
        
        if (orderGroupStatus.cartOrders && orderGroupStatus.cartOrders.length > 0) {
            const cartTotal = orderGroupStatus.cartOrders.reduce((sum, order) => {
                return sum + (order.totalAmount || 0)
            }, 0)
            totalAmount += cartTotal
        }

        if (totalAmount === 0 && orderGroupStatus.orderGroup) {
            totalAmount = orderGroupStatus.orderGroup.totalAmount || 0
        }

        summary.value = {
            groupId,
            totalAmount,
            tableInfo: orderGroupStatus.orderGroup?.table?.tableId 
                ? `桌號 ${orderGroupStatus.orderGroup.table.tableId}` 
                : ''
        }

        // 載入點數資訊
        await loadPointsInfo()

        console.log('載入完成:', summary.value)

    } catch (e) {
        console.error('載入結帳資料失敗:', e)
        await (window.Swal?.fire?.({
            icon: 'error',
            title: '載入失敗',
            text: e.message || '無法載入結帳資料，請重試',
            footer: '請確認群組ID是否正確'
        }) || Promise.resolve())
        router.replace('/')
    } finally {
        loading.value = false
    }
})

// 載入點數資訊
async function loadPointsInfo() {
    try {
        const userId = getCurrentUserId()
        console.log('載入點數資訊 - userId:', userId)
        
        if (!userId) {
            userLoggedIn.value = false
            return
        }

        userLoggedIn.value = true

        // 獲取用戶點數餘額
        console.log('調用點數餘額 API...')
        const balanceResponse = await api.get(`/points/balance/${userId}`)
        console.log('點數餘額回應:', balanceResponse.data)
        userPoints.value = balanceResponse.data.pointBalance || 0

        // 獲取結帳點數資訊
        console.log('調用結帳點數資訊 API...')
        const checkoutResponse = await api.get(`/points/checkout-info/${userId}`, {
            params: { orderAmount: summary.value.totalAmount }
        })
        console.log('結帳點數資訊回應:', checkoutResponse.data)
        
        maxUsablePoints.value = Math.min(
            checkoutResponse.data.maxUsablePoints || 0,
            userPoints.value,
            summary.value.totalAmount
        )

        console.log('點數資訊載入完成:', {
            userPoints: userPoints.value,
            maxUsablePoints: maxUsablePoints.value
        })

    } catch (error) {
        console.error('載入點數資訊失敗 - 詳細錯誤:', error)
        console.error('錯誤回應:', error.response?.data)
        console.error('HTTP 狀態:', error.response?.status)
        userLoggedIn.value = false
    }
}

// 計算折抵效果
function calculateDiscount() {
    pointsToUse.value = Math.min(
        Math.max(0, parseInt(pointsToUse.value) || 0),
        maxUsablePoints.value
    )
}

async function goPay() {
    submitting.value = true
    try {
        const gid = summary.value.groupId
        const userId = getCurrentUserId()
        
        console.log('=== 付款請求除錯資訊 ===')
        console.log('groupId:', gid)
        console.log('userId:', userId)
        console.log('pointsToUse:', pointsToUse.value)
        console.log('groupId 類型:', typeof gid)
        console.log('userId 類型:', typeof userId)
        console.log('是否為訪客:', userId === null)

        // ✅ 訪客付款友善提示
        if (!userId) {
            const confirmed = await window.Swal?.fire?.({
                icon: 'warning',
                title: '訪客付款提示',
                html: `
                    <div class="text-start">
                        <p>您目前以訪客身份付款，將<strong>無法享有以下優惠</strong>：</p>
                        <ul class="text-muted">
                            <li>❌ 無法使用點數折抵</li>
                            <li>❌ 無法累積消費點數</li>
                            <li>❌ 無法查詢付款紀錄</li>
                        </ul>
                        <p class="mt-3 text-success">
                            <i class="fa-solid fa-gift me-2"></i>
                            登入會員即可享有點數回饋！
                        </p>
                    </div>
                `,
                showCancelButton: true,
                confirmButtonText: '繼續付款',
                cancelButtonText: '返回登入',
                confirmButtonColor: '#198754',
                cancelButtonColor: '#0d6efd',
                customClass: {
                    popup: 'text-start'
                }
            })
            
            if (!confirmed.isConfirmed) {
                // 用戶選擇返回登入
                goToLogin()
                return
            }
        }

        if (payMethod.value === 'cash') {
            // ... 現金付款邏輯
            return
        }

        // 建立付款請求 - 包含點數使用 - 訪客 userId 為 null
        const paymentRequest = {
            orderGroupId: gid,
            payerUserId: userId,
            pointsToUse: userId ? pointsToUse.value : 0,
            returnURL: `${window.location.origin}/payment-result`
        }

        console.log('發送付款請求:', paymentRequest)

        const res = await api.post('/payment/create', paymentRequest)
        const paymentForm = res.data

        console.log('付款表單資料:', paymentForm)

        if (!paymentForm || !paymentForm.action || !paymentForm.formData) {
            console.error('付款表單資料不完整:', paymentForm)
            throw new Error('付款表單資料不完整')
        }

        // 存付款脈絡 - 包含點數資訊
        sessionStorage.setItem(
            'paymentContext',
            JSON.stringify({
                groupId: gid,
                originalAmount: summary.value.totalAmount,
                pointsUsed: userId ? pointsToUse.value : 0, 
                finalAmount: finalAmount.value,
                method: payMethod.value,
                merchantTradeNo: paymentForm.merchantTradeNo,
                isGuest: !userId  //  標記是否為訪客
            })
        )

        if (payMethod.value === 'ecpay') {
            submitEcpayForm(paymentForm)
        } else {
            console.log('其他支付方式待實作')
        }

    } catch (error) {
        console.error('付款處理失敗:', error)
        
        // ✅ 更詳細的錯誤訊息處理
        if (error.response?.data?.message) {
            errorMessage = error.response.data.message
        } else if (error.message?.includes('訪客無法使用點數')) {
            errorMessage = '訪客身份無法使用點數折抵，請登入後再試'
        } else if (error.message?.includes('後端錯誤 500')) {
            errorMessage = '後端服務錯誤，可能是OrderGroup不存在或付款記錄重複'
        } else if (error.message?.includes('後端錯誤 400')) {
            errorMessage = '請求資料格式錯誤，請檢查訂單資訊'
        } else if (error.message) {
            errorMessage = error.message
        }

        await (window.Swal?.fire?.({
            icon: 'error',
            title: '付款建立失敗',
            text: errorMessage,
            footer: 'GroupId: ' + summary.value.groupId
        }) || Promise.resolve())
    } finally {
        submitting.value = false
    }
}

// 提交綠界表單
function submitEcpayForm(paymentForm) {
    try {
        console.log('準備提交綠界表單:', paymentForm)
        
        const form = document.createElement('form')
        form.method = 'POST'
        form.action = paymentForm.action
        form.target = '_self'
        
        Object.entries(paymentForm.formData).forEach(([key, value]) => {
            const input = document.createElement('input')
            input.type = 'hidden'
            input.name = key
            input.value = value
            form.appendChild(input)
        })
        
        document.body.appendChild(form)
        console.log('提交表單到:', form.action)
        form.submit()
    } catch (error) {
        console.error('表單提交失敗:', error)
        throw error
    }
}

// 前往登入
function goToLogin() {
    sessionStorage.setItem('returnToCheckout', JSON.stringify({
        groupId: summary.value.groupId
    }))
    router.push('/login')
}

// 獲取當前用戶ID
function getCurrentUserId() {
    try {
        const sessionData = sessionStorage.getItem('session')
        if (!sessionData) return null
        
        const session = JSON.parse(sessionData)
        
        if (session.isLoggedIn && !session.isGuest && session.user?.id) {
            return parseInt(session.user.id)
        }
        
        return null
    } catch (error) {
        console.error('取得用戶ID失敗:', error)
        return null
    }
}
</script>

<style scoped>
.btn.active {
    border-color: var(--bs-secondary);
    background-color: rgb(27, 27, 27);
}

/* 點數相關樣式 */
.form-range::-webkit-slider-thumb {
    background-color: #198754;
}

.form-range::-moz-range-thumb {
    background-color: #198754;
    border: none;
}

.card.border-success {
    border-width: 2px !important;
}

.text-primary {
    color: #198754 !important;
}

/* 動畫效果 */
.alert {
    animation: slideIn 0.3s ease-out;
}

@keyframes slideIn {
    from {
        opacity: 0;
        transform: translateY(-10px);
    }
    to {
        opacity: 1;
        transform: translateY(0);
    }
}
</style>