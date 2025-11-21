<template>
    <teleport to="body">
        <div v-if="open" class="modal fade show d-block"
            style="background:rgba(0,0,0,.5); display: flex !important; align-items: center; justify-content: center;">
            <div class="modal-dialog modal-lg modal-dialog-centered">
                <div class="modal-content bg-dark text-light">
                    <div class="modal-header">
                        <h5 class="modal-title">桌位管理</h5>
                        <button type="button" class="btn-close btn-close-white" @click="closeSelf"
                            aria-label="關閉"></button>
                    </div>

                    <!-- 桌位資訊 -->
                    <div class="modal-body" style="min-height: 200px;">
                        <div class="mb-4">
                            <p class="mb-2"><strong>桌號：</strong>{{ table.tableId }}</p>
                            <p class="mb-2"><strong>座位數：</strong>{{ table.capacity }}</p>
                            <p class="mb-0">
                                <strong>狀態：</strong>
                                <span v-if="table.isAvailable === 'empty'" class="text-success">空桌</span>
                                <span v-else-if="table.isAvailable === 'dining'" class="text-danger">用餐中</span>
                                <span v-else-if="table.isAvailable === 'cleaning'" class="text-warning">清潔中</span>
                                <span v-else-if="table.isAvailable === 'booked'" class="text-info">已預約</span>
                                <span v-else class="text-muted">未知</span>
                            </p>
                        </div>

                        <!-- 下一筆訂位 -->
                        <div v-if="nextReservation || reservationStatus">
                            <table class="table table-sm table-bordered">
                                <thead>
                                    <tr>
                                        <th>訂位姓名</th>
                                        <th>人數</th>
                                        <th>時間</th>
                                        <th>狀態</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr v-if="nextReservation">
                                        <td>{{ nextReservation.bookedName }}</td>
                                        <td>{{ nextReservation.people }}</td>
                                        <td>{{ nextReservation.timeChoice }}</td>
                                        <td>{{ reservationStatus }}</td>
                                    </tr>
                                    <tr v-else>
                                        <td colspan="4" class="text-center">{{ reservationStatus }}</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <!-- 操作按鈕 -->
                    <div class="modal-body">
                        <div class="d-flex gap-3 justify-content-center">
                            <button class="btn btn-outline-primary btn-lg" @click="openStatusModal = true">
                                更改桌位狀態
                            </button>
                            <button class="btn btn-outline-warning btn-lg" @click="openEditTableModal = true">
                                更改桌號與座位數
                            </button>
                            <button class="btn btn-outline-info btn-lg" @click="openReservationModal = true">
                                查看訂位資訊
                            </button>
                        </div>
                    </div>

                    <div class="modal-footer">
                        <button class="btn btn-outline-light" @click="closeSelf">關閉</button>
                    </div>
                </div>
            </div>
        </div>
    </teleport>


    <!-- Modal：更改桌位狀態 -->
    <teleport to="body">
        <div v-if="openStatusModal" class="modal fade show d-block"
            style="background:rgba(0,0,0,.5); display: flex !important; align-items: center; justify-content: center;">
            <div class="modal-dialog modal-xl modal-dialog-centered" style="min-width: 600px;">
                <div class="modal-content bg-dark text-light">
                    <div class="modal-header">
                        <h5 class="modal-title">更改桌位狀態</h5>
                        <button type="button" class="btn-close btn-close-white"
                            @click="openStatusModal = false"></button>
                    </div>
                    <div class="modal-body p-4">
                        <label class="form-label">請選擇桌位狀態</label>
                        <select class="form-select form-select-lg" v-model="selectedStatus">
                            <option value="empty">空桌</option>
                            <option value="dining">用餐中</option>
                            <option value="cleaning">清潔中</option>
                            <option value="booked">已預約</option>
                        </select>
                    </div>
                    <div class="modal-footer">
                        <button class="btn btn-secondary" @click="openStatusModal = false">取消</button>
                        <button class="btn btn-primary" @click="saveStatus">確定</button>
                    </div>
                </div>
            </div>
        </div>
    </teleport>

    <!-- Modal：更改桌號 / 座位數 -->
    <teleport to="body">
        <div v-if="openEditTableModal" class="modal fade show d-block"
            style="background:rgba(0,0,0,.5); display: flex !important; align-items: center; justify-content: center;">
            <div class="modal-dialog modal-dialog-centered" style="min-width: 600px;">
                <div class="modal-content bg-dark text-light">
                    <div class="modal-header">
                        <h5 class="modal-title">更改桌號與座位數</h5>
                        <button type="button" class="btn-close btn-close-white"
                            @click="openEditTableModal = false"></button>
                    </div>
                    <div class="modal-body p-4">
                        <div class="mb-3">
                            <label class="form-label">桌號</label>
                            <input v-model="editedTableId" class="form-control" />
                        </div>
                        <div>
                            <label class="form-label">座位數</label>
                            <input type="number" v-model="editedCapacity" class="form-control" />
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button class="btn btn-secondary" @click="openEditTableModal = false">取消</button>
                        <button class="btn btn-warning" @click="saveTableInfo">儲存</button>
                    </div>
                </div>
            </div>
        </div>
    </teleport>

    <!-- Modal：顯示訂位資訊 -->
    <teleport to="body">
        <div v-if="openReservationModal" class="modal fade show d-block"
            style="background:rgba(0,0,0,.5); display: flex !important; align-items: center; justify-content: center;">
            <div class="modal-dialog modal-xl modal-dialog-centered" style="min-width: 600px;">
                <div class="modal-content bg-dark text-light">
                    <div class="modal-header">
                        <h5 class="modal-title">訂位資訊</h5>
                        <button type="button" class="btn-close btn-close-white"
                            @click="openReservationModal = false"></button>
                    </div>

                    <div class="modal-body p-4">
                        <table class="table table-dark align-middle">
                            <thead>
                                <tr>
                                    <th style="width: 120px">時間</th>
                                    <th>顧客</th>
                                    <th style="width: 80px">人數</th>
                                    <th style="width: 90px">桌位</th>
                                    <th style="width: 120px">預約狀態</th>
                                    <th style="width: 120px">報到狀態</th>
                                    <th>備註</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr v-for="r in currentPageData" :key="r.id">
                                    <td class="small">
                                        <div>{{ r.timeChoice }}</div>
                                        <div class="text-secondary">{{ r.reservationDate }}</div>
                                    </td>
                                    <td>
                                        <div class="fw-semibold">{{ r.bookedName }}</div>
                                        <div class="small">{{ r.phoneNumber }}</div>
                                    </td>
                                    <td>{{ r.people }}</td>
                                    <td>{{ r.restaurantTable?.tableId ?? "—" }}</td>
                                    <td>
                                        <span class="badge" :class="badgeClass(r.status)">
                                            {{ labelOf(r.status) }}
                                        </span>
                                    </td>
                                    <td>
                                        <span class="badge" :class="r.checkinStatus ? 'bg-success' : 'bg-danger'">
                                            {{ r.checkinStatus ? '已報到' : '未報到' }}
                                        </span>
                                    </td>
                                    <td class="small">{{ r.note }}</td>
                                </tr>
                                <tr v-if="reservationsForTable.length === 0">
                                    <td colspan="7" class="text-center py-4">此日期沒有符合條件的預約</td>
                                </tr>
                            </tbody>
                        </table>

                        <!-- 分頁控制 -->
                        <div class="d-flex justify-content-center align-items-center mt-2 gap-2">
                            <button class="btn btn-sm btn-outline-light" :disabled="page === 0"
                                @click="goToPrevPage">上一頁</button>
                            <span>第 {{ page + 1 }} / {{ displayPagination.totalPages }} 頁</span>
                            <button class="btn btn-sm btn-outline-light"
                                :disabled="page + 1 >= displayPagination.totalPages" @click="goToNextPage">下一頁</button>
                        </div>
                    </div>

                    <div class="modal-footer">
                        <button class="btn btn-outline-light" @click="openReservationModal = false">關閉</button>
                    </div>
                </div>
            </div>
        </div>
    </teleport>


</template>

<script setup>
import { ref, watch, computed } from "vue"
import api from "@/plugins/axios"

const props = defineProps({
    open: { type: Boolean, default: false },
    table: { type: Object, default: null },
    emptyTables: { type: Array, default: () => [] }
})

const emit = defineEmits([
    "update:open",
    "statusUpdated",
    "tableUpdated",
    "openTable",
    "closeTable",
    "moveTable",
    "cleanDone"
])

// ---------- Modal 控制 ----------
const openStatusModal = ref(false)
const openEditTableModal = ref(false)
const openReservationModal = ref(false)

function closeSelf() {
    emit("update:open", false)
}

// ---------- 桌位狀態 ----------
const selectedStatus = ref('empty')
watch(() => props.table, (newTable) => {
    if (newTable) {
        selectedStatus.value = newTable.isAvailable || 'empty'
        editedTableId.value = newTable.tableId
        editedCapacity.value = newTable.capacity
        fetchNextReservation()
        fetchReservations()
    }
})

async function saveStatus() {
    if (!props.table) return
    try {
        const res = await api.put(`/restaurantTable/${props.table.id}/status`, {
            isAvailable: selectedStatus.value
        })
        if (res.data.success) {
            props.table.isAvailable = selectedStatus.value
            emit('statusUpdated', props.table)
            openStatusModal.value = false
        } else {
            alert(res.data.message || '更新桌子狀態失敗')
        }
    } catch (err) {
        console.error(err)
        alert('更新桌子狀態失敗')
    }
}

// ---------- 桌號與座位數 ----------
const editedTableId = ref(0)
const editedCapacity = ref(2)

async function saveTableInfo() {
    if (!props.table) return
    try {
        const res = await api.put(`/restaurantTable/${props.table.id}/info`, {
            tableId: Number(editedTableId.value),
            capacity: Number(editedCapacity.value)
        })
        if (res.data.success) {
            props.table.tableId = editedTableId.value
            props.table.capacity = editedCapacity.value
            emit("tableUpdated", props.table)
            openEditTableModal.value = false
        } else {
            alert(res.data.message || "更新桌子資訊失敗")
        }
    } catch (err) {
        console.error(err)
        alert("更新桌子資訊失敗")
    }
}

// ---------- 訂位資料 ----------
const reservations = ref([])
const nextReservation = ref(null)
const reservationStatus = ref("無訂位")
const dateStr = ref(new Date().toISOString().slice(0, 10))
const page = ref(0)
const size = ref(10)

// 目前這桌的訂位（過濾 tableId）
const reservationsForTable = computed(() => {
    if (!props.table) return []
    return reservations.value.filter(r => r.restaurantTable?.tableId === props.table.tableId)
})

// 分頁
const currentPageData = computed(() => {
    const start = page.value * size.value
    return reservationsForTable.value.slice(start, start + size.value)
})

const displayPagination = computed(() => ({
    totalElements: reservationsForTable.value.length,
    totalPages: Math.ceil(reservationsForTable.value.length / size.value)
}))

const goToPrevPage = () => { if (page.value > 0) page.value-- }
const goToNextPage = () => { if (page.value + 1 < displayPagination.value.totalPages) page.value++ }
const goToSpecificPage = (n) => { page.value = n }

// Badge 與 label
function badgeClass(status) {
    return {
        RESERVED: "bg-primary",
        CHECKED_IN: "bg-success",
        COMPLETED: "bg-info",
        CANCELLED: "bg-danger",
        NO_SHOW: "bg-warning text-dark"
    }[status] || "bg-secondary"
}

function labelOf(s) {
    return { true: "已報到", false: "未報到" }[s] || s
}

// ---------- API ----------
async function fetchNextReservation() {
    if (!props.table) return
    try {
        const res = await api.get(`/restaurantTable/${props.table.tableId}/next`)
        if (res.data && res.data.reservation) {
            nextReservation.value = res.data.reservation
            reservationStatus.value = res.data.reservationStatus
        } else {
            nextReservation.value = null
            reservationStatus.value = res.data?.reservationStatus || "無訂位"
        }
    } catch (err) {
        console.error(err)
        nextReservation.value = null
        reservationStatus.value = "無訂位"
    }
}

async function fetchReservations() {
    try {
        const { data } = await api.get("/reservations/pos/list", {
            params: { reservationDate: dateStr.value }
        })
        reservations.value = data.content || []
    } catch (err) {
        console.error(err)
        reservations.value = []
    }
}

// ---------- watch open ----------
watch(() => props.open, (val) => {
    if (val) {
        page.value = 0
        fetchNextReservation()
        fetchReservations()
    }
})
</script>
