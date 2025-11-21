<template>
    <div class="merchant-dark p-3 position-relative">
        <!-- Header -->
        <ReservationHeader v-model:dateStr="dateStr" v-model:q="q" v-model:statusFilter="statusFilter"
            :all-statuses="ALL_STATUSES" :loading="isLoading" :labelOf="labelOf" @search="onSearch"
            @create="openCreate" />

        <!-- Table -->
        <ReservationTable :data="currentPageData" :loading="isLoading" :labelOf="labelOf" :badgeClass="badgeClass"
            @edit="openEdit" @delete="deleteReservation" @checkin="handleCheckin" />

        <!-- 分頁 -->
        <nav aria-label="Page navigation" v-if="displayPagination.totalPages > 1">
            <ul class="pagination justify-content-center">
                <li class="page-item" :class="{ disabled: page === 0 }">
                    <button class="page-link" @click="goToPrevPage()">上一頁</button>
                </li>
                <li v-for="n in displayPagination.totalPages" :key="n" class="page-item"
                    :class="{ active: page === n - 1 }">
                    <button class="page-link" @click="goToSpecificPage(n - 1)">
                        {{ n }}
                    </button>
                </li>
                <li class="page-item" :class="{ disabled: page + 1 >= displayPagination.totalPages }">
                    <button class="page-link" @click="goToNextPage()">下一頁</button>
                </li>
            </ul>
        </nav>

        <!-- Discord 通知（浮動右側卡片） -->
        <div class="discord-floating" :style="{ top: position.top + 'px', left: position.left + 'px' }"
            @mousedown="startDrag">
            <DiscordChat />
        </div>

        <!-- Modal -->
        <ReservationModal v-model:open="modalOpen" :mode="modalMode" :initial="editing" :table-options="tableOptions"
            @submit="onSubmit" />
    </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from "vue"
import api from "@/plugins/axios"

// 子組件
import ReservationHeader from "@/components/reservation/ReservationHeader.vue"
import ReservationTable from "@/components/reservation/ReservationTable.vue"
import ReservationModal from "@/components/reservation/ReservationModal.vue"
import DiscordChat from "@/components/discord/DiscordChat.vue"

// 狀態
const isLoading = ref(false)
const todayISO = new Date().toISOString().slice(0, 10)
const dateStr = ref(todayISO)
const q = ref("")
const statusFilter = ref("")
const page = ref(0)
const size = ref(10)
const reservations = ref([])
const totalPages = ref(0)
const totalElements = ref(0)
const MIN_LOADING_MS = 300

// Discord 顯示控制
const discordRef = ref(null)
const position = ref({ top: 400, left: window.innerWidth - 400 }) // 預設右上角

let isDragging = false
let dragOffset = { x: 0, y: 0 }

function startDrag(e) {
    // 只允許拖曳 header（可改成 .discord-header）
    if (!e.target.closest(".header")) return

    isDragging = true
    dragOffset.x = e.clientX - position.value.left
    dragOffset.y = e.clientY - position.value.top

    document.addEventListener("mousemove", onDrag)
    document.addEventListener("mouseup", stopDrag)
}

function onDrag(e) {
    if (!isDragging) return
    position.value.left = e.clientX - dragOffset.x
    position.value.top = e.clientY - dragOffset.y
}

function stopDrag() {
    isDragging = false
    document.removeEventListener("mousemove", onDrag)
    document.removeEventListener("mouseup", stopDrag)
}

// 狀態 Label
const ALL_STATUSES = ["true", "false"]
const STATUS_LABELS = { true: "已報到", false: "未報到" }

function labelOf(s) {
    return STATUS_LABELS[s] || s
}
function badgeClass(s) {
    return {
        RESERVED: "bg-primary",
        CHECKED_IN: "bg-success",
        COMPLETED: "bg-info",
        CANCELLED: "bg-danger",
        NO_SHOW: "bg-warning text-dark",
    }[s] || "bg-secondary"
}

// 查詢 API
const onSearch = async (newPage = 0) => {
    const pageNum = Number.isInteger(newPage) ? newPage : 0
    page.value = Math.max(0, pageNum)

    isLoading.value = true
    const start = Date.now()

    try {
        const { data } = await api.get("/reservations/pos/list", {
            params: {
                reservationDate: dateStr.value || undefined,
                keyword: q.value.trim() || undefined,
                page: page.value,
                size: size.value,
            },
        })
        reservations.value = data.content || []
        totalPages.value = data.totalPages || 0
        totalElements.value = data.totalElements || 0
    } catch (err) {
        console.error("查詢失敗", err)
    } finally {
        const elapsed = Date.now() - start
        const waitTime = MIN_LOADING_MS - elapsed
        if (waitTime > 0) await new Promise(r => setTimeout(r, waitTime))
        isLoading.value = false
    }
}

// 分頁資訊
const filtered = computed(() => {
    return reservations.value.filter(r => {
        if (statusFilter.value !== "") {
            const isCheckedIn = r.checkinStatus === true
            const filterValue = statusFilter.value === "true"
            return isCheckedIn === filterValue
        }
        return true
    })
})

const filteredPagination = computed(() => {
    const count = filtered.value.length
    return {
        totalElements: count,
        totalPages: Math.ceil(count / size.value),
        hasFilter: statusFilter.value !== "",
    }
})

const currentPageData = computed(() => {
    if (!filteredPagination.value.hasFilter) return filtered.value
    const start = page.value * size.value
    return filtered.value.slice(start, start + size.value)
})

const displayPagination = computed(() => {
    return filteredPagination.value.hasFilter
        ? { totalElements: filteredPagination.value.totalElements, totalPages: filteredPagination.value.totalPages }
        : { totalElements: totalElements.value, totalPages: totalPages.value }
})

// 分頁控制
const goToPrevPage = () => {
    if (page.value > 0) {
        if (filteredPagination.value.hasFilter) page.value--
        else onSearch(page.value - 1)
    }
}
const goToNextPage = () => {
    if (page.value + 1 < displayPagination.value.totalPages) {
        if (filteredPagination.value.hasFilter) page.value++
        else onSearch(page.value + 1)
    }
}
const goToSpecificPage = n => {
    if (n >= 0 && n < displayPagination.value.totalPages) {
        if (filteredPagination.value.hasFilter) page.value = n
        else onSearch(n)
    }
}

// 刪除
const deleteReservation = async id => {
    isLoading.value = true
    try {
        const res = await api.delete(`/reservations/pos/delete/${id}`)
        if (res.status === 200) {
            reservations.value = reservations.value.filter(r => r.id !== id)
            await Swal.fire("刪除成功", res.data.message, "success")
        }
    } catch (err) {
        await Swal.fire("刪除失敗", err.response?.data?.message || "請稍後再試", "error")
    } finally {
        isLoading.value = false
    }
}

// 報到 + QRCode
const checkinReservation = async id => {
    try {
        const { data } = await api.put(`/reservations/pos/checkin/${id}`)
        await Swal.fire("更新狀態成功", data.message, "success")
        await onSearch(page.value)
        return true
    } catch (err) {
        await Swal.fire("更新失敗", err.response?.data?.message || "請稍後再試", "error")
        return false
    }
}
const generateQrCode = async tableId => {
    try {
        const { data } = await api.post(`/qr/generate/${tableId}`)
        await Swal.fire({
            icon: "success",
            title: "成功生成 QR Code",
            html: `
        <p>${data.message}</p>
        <p>桌號：${data.tableId}</p>
        <p>會話 ID：${data.orderGroupId}</p>
      `,
        })
    } catch (err) {
        await Swal.fire("生成失敗", err.response?.data?.message || "請稍後再試", "error")
    }
}
const handleCheckin = async r => {
    if (await checkinReservation(r.id)) await generateQrCode(r.restaurantTable.tableId)
}

// Modal 狀態
const modalOpen = ref(false)
const modalMode = ref("create")
const editing = ref(null)
const tableOptions = ref([])

const openCreate = () => {
    modalMode.value = "create"
    editing.value = null
    modalOpen.value = true
}
const openEdit = row => {
    modalMode.value = "edit"
    editing.value = row
    modalOpen.value = true
}
const onSubmit = async payload => {
    try {
        let res
        if (modalMode.value === "create") {
            res = await api.post("/reservations/pos/create", payload)
        } else {
            res = await api.put(`/reservations/pos/update/${editing.value.id}`, payload)
        }
        await Swal.fire("成功", res.data.message || "", "success")
        modalOpen.value = false
        onSearch()
    } catch (err) {
        const data = err.response?.data
        if (data && typeof data === "object") {
            const msg = Object.values(data).join("<br/>")
            await Swal.fire({ icon: "error", title: "失敗", html: msg })
        } else {
            await Swal.fire("失敗", "請稍後再試", "error")
        }
    }
}

// 篩選 reset page
watch(statusFilter, () => (page.value = 0))

onMounted(onSearch)
</script>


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

.badge {
    font-weight: 600;
    color: #fff;
}

.bg-success {
    background-color: #28a745;
    /* 綠 */
}

.bg-danger {
    background-color: #dc3545;
    /* 紅 */
}

/* Discord 通知浮動 */
.discord-floating {
    position: fixed;
    width: 360px;
    max-height: 500px;
    z-index: 3000;
    box-shadow: 0 6px 20px rgba(0, 0, 0, 0.4);
    border-radius: 12px;
    overflow: hidden;
    cursor: grab;
}

.discord-floating:active {
    cursor: grabbing;
}
</style>
