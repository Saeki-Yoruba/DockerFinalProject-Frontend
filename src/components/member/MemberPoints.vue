<template>
    <div class="card shadow-sm">
        <div class="card-body">
            <h2 class="h5 mb-4">我的點數</h2>

            <!-- 載入中 -->
            <div v-if="loading" class="text-center py-4">
                <div class="spinner-border spinner-border-sm me-2"></div>
                <span>載入點數資料中...</span>
            </div>

            <!-- 載入錯誤 -->
            <div v-else-if="error" class="alert alert-danger">
                <h6>載入失敗</h6>
                <p class="mb-2">{{ error }}</p>
                <button class="btn btn-outline-danger btn-sm" @click="loadPointsData">重新載入</button>
            </div>

            <!-- 未登入提示 -->
            <div v-else-if="!isLoggedIn" class="alert alert-warning">
                <h6>請先登入</h6>
                <p class="mb-2">您需要登入會員才能查看點數記錄</p>
                <button class="btn btn-outline-primary btn-sm" @click="goToLogin">立即登入</button>
            </div>

            <!-- 正常資料顯示 -->
            <template v-else>
                <!-- 點數總覽 -->
                <div class="mb-4">
                    <div class="row g-3">
                        <div class="col-md-4">
                            <div class="card bg-primary text-white">
                                <div class="card-body text-center">
                                    <h5 class="card-title mb-1">可用點數 {{ currentBalance }} 點</h5>
                                    
                                </div>
                            </div>
                        </div>
                        <div class="col-md-4">
                            <div class="card bg-success text-white">
                                <div class="card-body text-center">
                                    <h5 class="card-title mb-1">累計獲得 {{ totalEarned }} 點</h5>
                                    
                                </div>
                            </div>
                        </div>
                        <div class="col-md-4">
                            <div class="card bg-info text-white">
                                <div class="card-body text-center">
                                    <h5 class="card-title mb-1">累計使用 {{ totalUsed }} 點</h5>
                                    
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- 點數規則提示 -->
                <div class="alert alert-info">
                    <h6 class="alert-heading">點數規則</h6>
                    <ul class="mb-0 small">
                        <li>1 點可折抵 1 元</li>
                        <li>點數有效期 12 個月</li>
                        <li>使用點數後仍可累積新點數</li>
                    </ul>
                </div>

                <!-- 無紀錄 -->
                <div v-if="records.length === 0" class="text-muted text-center py-4">
                    <i class="fas fa-coins fa-3x mb-3 opacity-50"></i>
                    <p>目前尚無點數紀錄</p>
                    <small>完成首次消費即可開始累積點數</small>
                </div>

                <!-- 點數紀錄表格 -->
                <div v-else>
                    <h6 class="mb-3">點數異動記錄</h6>
                    <div class="table-responsive">
                        <table class="table align-middle">
                            <thead class="table-light">
                                <tr>
                                    <th style="width: 160px;">日期</th>
                                    <th>類型</th>
                                    <th>說明</th>
                                    <th class="text-end" style="width: 100px;">變動</th>
                                    <th class="text-end" style="width: 100px;">餘額</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr v-for="record in records" :key="record.id">
                                    <td>
                                        <small>{{ formatDate(record.createdAt) }}</small>
                                    </td>
                                    <td>
                                        <span class="badge" :class="getTypeClass(record.type)">
                                            {{ getTypeLabel(record.type) }}
                                        </span>
                                    </td>
                                    <td>
                                        <div>{{ record.description }}</div>
                                        <small v-if="record.expiredAt" class="text-muted">
                                            到期：{{ formatDate(record.expiredAt) }}
                                        </small>
                                    </td>
                                    <td class="text-end">
                                        <span :class="record.pointsAmount > 0 ? 'text-success fw-bold' : 'text-danger fw-bold'">
                                            {{ record.pointsAmount > 0 ? '+' : '' }}{{ record.pointsAmount }}
                                        </span>
                                    </td>
                                    <td class="text-end">
                                        <small class="text-muted">{{ record.balanceAfter }}</small>
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>

                    <!-- 分頁 -->
                    <div v-if="records.length >= 10" class="text-center mt-3">
                        <button class="btn btn-outline-primary btn-sm" @click="loadMoreRecords">
                            載入更多記錄
                        </button>
                    </div>
                </div>
            </template>
        </div>
    </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

// 狀態管理
const loading = ref(true)
const error = ref(null)
const isLoggedIn = ref(false)

// 點數資料
const currentBalance = ref(0)
const totalEarned = ref(0)
const totalUsed = ref(0)
const records = ref([])

onMounted(async () => {
    await loadPointsData()
})

// 載入點數資料
async function loadPointsData() {
    try {
        loading.value = true
        error.value = null

        const userId = getCurrentUserId()
        if (!userId) {
            isLoggedIn.value = false
            loading.value = false
            return
        }

        isLoggedIn.value = true

        // 準備認證 headers
        const headers = getAuthHeaders()

        // 1. 載入點數統計
        const statisticsResponse = await fetch(`/api/points/statistics/${userId}`, {
            method: 'GET',
            headers: headers
        })

        if (!statisticsResponse.ok) {
            throw new Error(`載入點數統計失敗: ${statisticsResponse.status}`)
        }

        const statistics = await statisticsResponse.json()
        currentBalance.value = statistics.currentBalance || 0
        totalEarned.value = statistics.totalEarned || 0
        totalUsed.value = statistics.totalUsed || 0

        // 2. 載入點數歷史記錄
        const historyResponse = await fetch(`/api/points/history/${userId}`, {
            method: 'GET',
            headers: headers
        })

        if (!historyResponse.ok) {
            throw new Error(`載入點數記錄失敗: ${historyResponse.status}`)
        }

        const historyData = await historyResponse.json()
        records.value = historyData

        console.log('點數資料載入成功:', {
            statistics,
            recordsCount: records.value.length
        })

    } catch (err) {
        console.error('載入點數資料失敗:', err)
        error.value = err.message || '載入點數資料時發生錯誤'
    } finally {
        loading.value = false
    }
}

// 載入更多記錄 (可選實作)
async function loadMoreRecords() {
    // 這裡可以實作分頁載入
    console.log('載入更多記錄...')
}

// 取得當前用戶ID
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

// 取得認證 headers
function getAuthHeaders() {
    const headers = {
        'Content-Type': 'application/json'
    }

    const sessionData = sessionStorage.getItem('session')
    if (sessionData) {
        try {
            const session = JSON.parse(sessionData)
            if (session.user?.token) {
                headers['Authorization'] = `Bearer ${session.user.token}`
            }
        } catch (error) {
            console.error('取得認證 token 失敗:', error)
        }
    }

    return headers
}

// 格式化日期
function formatDate(isoString) {
    if (!isoString) return '-'
    
    const date = new Date(isoString)
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    const hours = String(date.getHours()).padStart(2, '0')
    const minutes = String(date.getMinutes()).padStart(2, '0')
    
    return `${year}/${month}/${day} ${hours}:${minutes}`
}

// 取得點數類型標籤
function getTypeLabel(type) {
    const typeLabels = {
        'ORDER_EARN': '消費獲得',
        'ORDER_USE': '消費使用',
        'ADMIN_GRANT': '管理員給予',
        'ADMIN_DEDUCT': '管理員扣除',
        'EXPIRED': '點數過期',
        'REFUND': '退款返還'
    }
    return typeLabels[type] || type
}

// 取得點數類型樣式
function getTypeClass(type) {
    const typeClasses = {
        'ORDER_EARN': 'bg-success',
        'ORDER_USE': 'bg-primary',
        'ADMIN_GRANT': 'bg-info',
        'ADMIN_DEDUCT': 'bg-warning',
        'EXPIRED': 'bg-secondary',
        'REFUND': 'bg-success'
    }
    return typeClasses[type] || 'bg-secondary'
}

// 前往登入頁面
function goToLogin() {
    router.push('/login')
}
</script>

<style scoped>
.card {
    border: none;
}

.table th {
    border-top: none;
    font-weight: 600;
    font-size: 0.9rem;
}

.badge {
    font-size: 0.7rem;
}

.spinner-border-sm {
    width: 1rem;
    height: 1rem;
}

.fa-coins {
    color: #ffc107;
}

@media (max-width: 768px) {
    .table-responsive {
        font-size: 0.9rem;
    }
    
    .card-body {
        padding: 1rem;
    }
}
</style>