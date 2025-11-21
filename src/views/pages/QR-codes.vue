<template>
    <div class="merchant-dark p-3">
        <!-- Header -->
        <header class="d-flex align-items-center justify-content-between mb-3 topbar flex-wrap gap-2">
            <h2 class="h5 mb-0">群組 QR 碼管理</h2>
            <div>
                <button class="btn btn-primary btn-sm" @click="createOpen = true">
                    <i class="fa fa-plus me-1"></i> 產生新 QR 碼
                </button>
            </div>
        </header>

        <!-- 載入中 -->
        <div v-if="loading" class="text-center py-5">載入中…</div>

        <!-- 錯誤訊息 -->
        <div v-else-if="error" class="alert alert-danger">
            <h5>載入失敗</h5>
            <p>{{ error }}</p>
            <button class="btn btn-outline-danger btn-sm" @click="loadActiveOrders">重新載入</button>
        </div>

        <!-- 內容 -->
        <div v-else>
            <div v-if="qrCodes.length === 0" class="text-center py-5">
                尚未產生任何 QR 碼
            </div>

            <div v-else class="table-responsive">
                <table class="table table-dark align-middle product-table">
                    <thead>
                        <tr>
                            <th style="width:80px">桌號</th>
                            <th style="width:200px">群組 ID</th>
                            <th style="width:140px" class="text-center">QR 碼</th>
                            <th style="width:200px">建立時間</th>
                            <th style="width:260px" class="text-center">操作</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-for="qr in qrCodes" :key="qr.orderGroupId">
                            <td class="fw-semibold">{{ qr.tableId }}</td>
                            <td>
                                {{ qr.orderGroupId.toString() }}
                            </td>
                            <td class="text-center">
                                <qrcode-vue :value="qr.link" :size="80" level="M" class="rounded bg-white p-1" />
                            </td>
                            <td>{{ formatDateTime(qr.createdAt) }}</td>
                            <td class="text-center">
                                <div class="d-flex gap-2 justify-content-center">
                                    <button class="btn btn-outline-light btn-sm" @click="copyLink(qr)">複製連結</button>
                                    <button class="btn btn-outline-info btn-sm" @click="printQr(qr)">列印</button>
                                    <!-- <button class="btn btn-outline-success btn-sm"
                                        @click="completeOrder(qr)">完成訂單</button> -->
                                    <button class="btn btn-outline-danger btn-sm" @click="forceCompleteOrder(qr)">強制結束訂單
                                    </button>
                                </div>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>

        <!-- Modal -->
        <QrCodeModal :tables="availableTables" :show="createOpen" @close="createOpen = false"
            @create="generateQrCode" />
    </div>
</template>

<script setup>
import { ref, onMounted } from "vue"
import { useToast } from "vue-toastification"
import QrcodeVue from "qrcode.vue"
import QRCode from "qrcode"
import QrCodeModal from "@/components/pos/QrCodeModal.vue"
import api from "@/plugins/axios"

const toast = useToast()
const loading = ref(true)
const error = ref(null)
const qrCodes = ref([])
const createOpen = ref(false)
const availableTables = ref([])

onMounted(() => {
    loadActiveOrders()
    loadAvailableTables()
})

// 載入所有活躍的訂單群組
async function loadActiveOrders() {
    loading.value = true
    error.value = null

    try {
        const response = await api.get(`/qr/active-orders`)
        console.log("API 回應:", response.data)

        // 確保 response.data 是陣列
        let orderGroups = []
        if (Array.isArray(response.data)) {
            orderGroups = response.data
        } else if (response.data && Array.isArray(response.data.data)) {
            orderGroups = response.data.data
        } else if (response.data && response.data.orderGroups) {
            orderGroups = response.data.orderGroups
        } else {
            console.warn("API 回應格式不符預期:", response.data)
            orderGroups = []
        }

        // 將後端資料轉換為前端需要的格式
        qrCodes.value = response.data.map(orderGroup => ({
            orderGroupId: orderGroup.id,
            tableId: orderGroup.table?.tableId || orderGroup.table?.id,
            link: `${window.location.origin}/menu?groupId=${orderGroup.id}`,
            createdAt: orderGroup.createdAt
        }))

    } catch (err) {
        console.error("載入活躍訂單失敗:", err)
        error.value = err.response?.data?.message || "載入資料失敗"
        toast.error("載入資料失敗")
    } finally {
        loading.value = false
    }
}

// 載入可用桌號
async function loadAvailableTables() {
    try {
        console.log("開始載入空桌資料...")

        // 呼叫後端 API 取得空桌列表
        const response = await api.get('/restaurantTable/empty')

        console.log("空桌 API 回應:", response.data)

        // 檢查 API 回應是否成功
        if (response.data.success) {
            // 從後端資料中提取桌號
            const emptyTables = response.data.data

            // 轉換為桌號陣列 (取 tableId 欄位)
            availableTables.value = emptyTables.map(table => table.tableId)

            console.log("成功載入空桌:", availableTables.value)

            // 如果沒有空桌，可以顯示提示
            if (availableTables.value.length === 0) {
                toast.warning("目前沒有可用的空桌")
            }
        } else {
            // API 回應失敗
            console.warn("空桌 API 回應失敗:", response.data.message)
            toast.warning(response.data.message || "載入空桌資料失敗")

            // 使用預設桌號作為備案
            availableTables.value = [1, 2, 3, 4, 5]
        }

    } catch (err) {
        console.error("載入桌號失敗:", err)

        // 根據錯誤類型顯示不同訊息
        let errorMessage = "載入空桌資料失敗"

        if (err.response) {
            // 伺服器回應錯誤
            if (err.response.status === 404) {
                errorMessage = "目前沒有空桌"
                toast.info(errorMessage)
            } else {
                errorMessage = err.response.data?.message || `伺服器錯誤 (${err.response.status})`
                toast.error(errorMessage)
            }
        } else if (err.request) {
            // 網路連線錯誤
            errorMessage = "網路連線失敗，請檢查網路狀態"
            toast.error(errorMessage)
        } else {
            // 其他錯誤
            errorMessage = err.message || "未知錯誤"
            toast.error(errorMessage)
        }

        // 使用預設桌號作為備案
        console.log("使用預設桌號作為備案")
        availableTables.value = [1, 2, 3, 4, 5]
    }
}

// 修改桌子狀態
async function saveStatus(tableId, newStatus) {
    try {
        const res = await api.put(`/restaurantTable/${tableId}/status`, {
            isAvailable: newStatus
        })
        if (res.data.success) {
            // 這裡直接更新 availableTables (如果有用到的話)
            availableTables.value = availableTables.value.filter(id => id !== tableId)
        } else {
            toast.error(res.data.message || '更新桌子狀態失敗')
        }
    } catch (err) {
        console.error("更新桌子狀態失敗:", err)
        toast.error('更新桌子狀態失敗')
    }
}

// 產生 QR 碼
async function generateQrCode(tableId) {
    try {
        const response = await api.post(`/qr/generate/${tableId}`)
        if (response.data.success) {
            const newQrCode = {
                orderGroupId: response.data.orderGroupId,
                tableId: response.data.tableId,
                link: `${window.location.origin}/menu?groupId=${response.data.orderGroupId}`,
                createdAt: response.data.orderGroup?.createdAt || new Date().toISOString()
            }
            // 添加到列表頭部
            qrCodes.value.unshift(newQrCode)
            toast.success(`桌號 ${tableId} 的 QR 碼已成功產生`)
            createOpen.value = false

            // 產生 QR 碼成功 → 自動改成 "dining"
            await saveStatus(tableId, "dining")
        } else {
            throw new Error(response.data.message || "產生 QR 碼失敗")
        }
    } catch (err) {
        console.error("產生 QR 碼失敗:", err)

        let errorMessage = "產生 QR 碼失敗"
        if (err.response?.data?.message) {
            errorMessage = err.response.data.message
        } else if (err.message) {
            errorMessage = err.message
        }

        toast.error(errorMessage)
    }
}

// 強制結束訂單
async function forceCompleteOrder(qr) {
    if (!confirm(`確定要強制結束桌號 ${qr.tableId} 的訂單嗎？\n注意：此操作將立即終止該桌的點餐會話`)) {
        return
    }

    try {
        const response = await api.put(`/qr/force-complete/${qr.orderGroupId}`)

        if (response.data.success || response.data.success === "true") {
            // 從列表中移除
            qrCodes.value = qrCodes.value.filter(item => item.orderGroupId !== qr.orderGroupId)
            toast.warning(`桌號 ${qr.tableId} 的訂單已強制結束`)

            // 強制結束後，把桌子狀態改回 empty
            await saveStatus(qr.tableId, "empty")
        } else {
            throw new Error(response.data.message || "強制結束訂單失敗")
        }

    } catch (err) {
        console.error("強制結束訂單失敗:", err)
        toast.error(err.response?.data?.message || "強制結束訂單失敗")
    }
}

// 列印QR碼
async function printQr(qr) {
    try {
        const dataUrl = await QRCode.toDataURL(qr.link, { width: 200 })
        const win = window.open("", "_blank")
        win.document.write(`
      <html>
        <head><title>列印 QR 碼</title></head>
        <body style="text-align:center; padding:20px;">
          <h3>桌號 ${qr.tableId}</h3>
          <img src="${dataUrl}" alt="QR Code" />
        </body>
      </html>
    `)
        win.document.close()
        win.print()
    } catch (e) {
        console.error("列印失敗", e)
        toast.error("列印失敗")
    }
}

// 複製連結
function copyLink(qr) {
    navigator.clipboard.writeText(qr.link)
        .then(() => {
            toast.success("已複製連結到剪貼板")
        })
        .catch(() => {
            toast.error("複製連結失敗")
        })
}

// 格式化日期時間
function formatDateTime(dateString) {
    if (!dateString) return ""

    try {
        const date = new Date(dateString)
        return date.toLocaleString("zh-TW", {
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit"
        })
    } catch (err) {
        return dateString
    }
}

</script>

<style scoped>
.page {
    max-width: 1320px;
    background: #0f172a;
}

/* 卡片背景 */
.bg-panel {
    background: #111827;
    border: 1px solid #1f2937;
    border-radius: 12px;
}

/* 表格頭、內容 */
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

.product-table tbody tr {
    background: #111827;
    transition: background 0.2s;
}

.product-table tbody tr:hover {
    background: #1e293b;
}

.product-table td {
    border: none;
    vertical-align: middle;
}
</style>