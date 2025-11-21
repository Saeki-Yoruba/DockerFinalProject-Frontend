<template>
    <div class="merchant-dark p-4">
        <div class="row g-4">
            <!-- 左側：營業時間 -->
            <div class="col-md-6">
                <BusinessHoursCard :hours="businessHours" :loading="loading.businessHours" @create="openCreateBusiness"
                    @edit="openEditBusiness" @delete="deleteBusinessHour" />
            </div>

            <!-- 右側：公休日 -->
            <div class="col-md-6">
                <StoreHolidayCard :holidays="storeHolidays" :loading="loading.holidays" @create="openCreateHoliday"
                    @edit="openEditHoliday" @delete="deleteHoliday" />
            </div>
        </div>
    </div>

    <!-- Modals -->
    <StoreHolidayModal v-if="holidayModal.open" v-model:open="holidayModal.open" :mode="holidayModal.mode"
        :initial="holidayModal.editing" @submit="onHolidaySubmit" />

    <BusinessHoursModal v-if="businessModal.open" v-model:open="businessModal.open" :mode="businessModal.mode"
        :initial="businessModal.editing" :table-options="businessTableOptions" @submit="onBusinessSubmit" />
</template>

<script setup>
import { ref, reactive, onMounted, onErrorCaptured } from "vue"
import Swal from "sweetalert2"
import api from "@/plugins/axios"

// 子組件
import BusinessHoursCard from "@/components/businesshour/BusinessHoursCard.vue"
import StoreHolidayCard from "@/components/storeHoliday/StoreHolidayCard.vue"
import BusinessHoursModal from "@/components/businesshour/BusinessHoursModal.vue"
import StoreHolidayModal from "@/components/storeHoliday/StoreHolidayModal.vue"

// 狀態
const businessHours = ref([])
const storeHolidays = ref([])

const loading = reactive({
    businessHours: false,
    holidays: false
})

// Modal 狀態
const businessModal = reactive({ open: false, mode: "create", editing: null })
const holidayModal = reactive({ open: false, mode: "create", editing: null })

const businessTableOptions = ref([])

// -------- 錯誤捕捉 --------
onErrorCaptured((err) => {
    console.error("Component Error:", err)
    Swal.fire({ icon: "error", title: "組件錯誤", text: "請刷新頁面重試" })
    return false
})

// -------- 營業時間 --------
function openCreateBusiness() {
    businessModal.mode = "create"
    businessModal.editing = null
    businessModal.open = true
}

function openEditBusiness(businessHour) {
    console.log("🟡 點擊編輯，傳入的 businessHour:", businessHour)
    businessModal.mode = "edit"
    businessModal.editing = { ...businessHour }
    console.log("🟡 設定完 businessModal.editing:", businessModal.editing)
    businessModal.open = true
    console.log("🟡 打開 modal，open:", businessModal.open)
}

async function onBusinessSubmit(payload) {
    try {
        let res
        if (businessModal.mode === "create") {
            res = await api.post("/businessHours/create", payload)
        } else {
            res = await api.put(`/businessHours/update/${businessModal.editing.id}`, payload)
        }
        await Swal.fire("成功", res.data?.message || "", "success")
        businessModal.open = false
        await loadBusinessHours()
    } catch (err) {
        console.error("Business submit error:", err)
        Swal.fire("失敗", err.message || "請稍後再試", "error")
    }
}

function deleteBusinessHour(id) {
    if (!id) return
    Swal.fire({
        title: "確定刪除？",
        icon: "warning",
        showCancelButton: true
    }).then(async (res) => {
        if (!res.isConfirmed) return
        await api.delete(`/businessHours/delete/${id}`)
        await loadBusinessHours()
        Swal.fire("刪除成功", "", "success")
    })
}

async function loadBusinessHours() {
    loading.businessHours = true
    try {
        const { data } = await api.get("/businessHours/list")
        businessHours.value = Array.isArray(data) ? data : []
    } catch {
        businessHours.value = []
    } finally {
        loading.businessHours = false
    }
}

// -------- 公休日 --------
function openCreateHoliday() {
    holidayModal.mode = "create"
    holidayModal.editing = null
    holidayModal.open = true
}

function openEditHoliday(holiday) {
    if (!holiday?.id) return
    holidayModal.mode = "edit"
    holidayModal.editing = { ...holiday }
    holidayModal.open = true
}

async function onHolidaySubmit(payload) {
    try {
        let res
        if (holidayModal.mode === "create") {
            res = await api.post("/storeholidays/create", payload)
        } else {
            res = await api.put(`/storeholidays/update/${holidayModal.editing.id}`, payload)
        }
        await Swal.fire("成功", res.data?.message || "", "success")
        holidayModal.open = false
        await loadStoreHolidays()
    } catch (err) {
        console.error("Holiday submit error:", err)
        Swal.fire("失敗", err.message || "請稍後再試", "error")
    }
}

function deleteHoliday(id) {
    if (!id) return
    Swal.fire({
        title: "確定刪除？",
        icon: "warning",
        showCancelButton: true
    }).then(async (res) => {
        if (!res.isConfirmed) return
        await api.delete(`/storeholidays/delete/${id}`)
        await loadStoreHolidays()
        Swal.fire("刪除成功", "", "success")
    })
}

async function loadStoreHolidays() {
    loading.holidays = true
    try {
        const { data } = await api.get("/storeholidays/list")
        storeHolidays.value = Array.isArray(data) ? data : []
    } catch {
        storeHolidays.value = []
    } finally {
        loading.holidays = false
    }
}

// -------- 初始化 --------
onMounted(() => {
    loadBusinessHours()
    loadStoreHolidays()
})
</script>


<style scoped>
.badge-equal {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 80px;
    height: 28px;
    padding: 0;
}

.badge-equal>button {
    margin: 0;
}

.card {
    background: #0f172a;
    border: none;
    color: #e5e7eb;
    border-radius: 12px;
}

.form-label {
    font-weight: 600;
}

/* 載入動畫 */
.fa-spin {
    animation: fa-spin 2s infinite linear;
}

@keyframes fa-spin {
    0% {
        transform: rotate(0deg);
    }

    100% {
        transform: rotate(360deg);
    }
}

.discord-wrapper {
    position: fixed;
    top: 20px;
    /* 與視窗頂部距離 */
    right: 20px;
    /* 與視窗右側距離 */
    width: 350px;
    /* 固定寬度 */
    height: calc(100vh - 40px);
    /* 高度適應視窗 */
    z-index: 999;
}

/* 左側內容右側留空，避免被遮擋 */
.content-left {
    margin-right: 370px;
    /* Discord 寬度 + 間距 */
}
</style>