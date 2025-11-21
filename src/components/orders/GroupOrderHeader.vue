<template>
    <div class="text-center mb-3">
        <h1 class="h5 mb-1">群組訂單</h1>
        <div class="text-muted small">
            桌號：{{ tableNo || '—' }}
        </div>
        <div class="text-muted small">
            本群組訂單將由一人於結帳時統一付款<br />
            若使用現金，請至櫃台買單
        </div>
        <div class="mt-2">
            <span class="badge" :class="badgeClass(status)">{{ statusText }}</span>
        </div>
    </div>
</template>

<script setup>
import { computed } from "vue"

const props = defineProps({
    groupId: String,
    tableNo: String,
    canAddOrder: Boolean,
    canSubmitFirstOrder: Boolean,
    orderGroup: Object, // ← 從 details API 取得，裡面有 completedAt
})

// 狀態判斷
const status = computed(() => {
    if (props.orderGroup?.completedAt) return "COMPLETED"
    if (props.canAddOrder && props.canSubmitFirstOrder) return "ORDERING"
    if (props.canAddOrder && !props.canSubmitFirstOrder) return "ADDING"
    if (!props.canAddOrder) return "CHECKOUT"
    return "UNKNOWN"
})

// 標籤文字
const statusText = computed(() => {
    switch (status.value) {
        case "ORDERING": return "點餐中"
        case "ADDING": return "追加點餐中"
        case "CHECKOUT": return "已結帳"
        case "COMPLETED": return "已結束"
        default: return "—"
    }
})

// 標籤顏色
const badgeClass = (s) => {
    switch (s) {
        case "ORDERING": return "text-bg-info"
        case "ADDING": return "text-bg-primary"
        case "CHECKOUT": return "text-bg-warning"
        case "COMPLETED": return "text-bg-success"
        default: return "text-bg-secondary"
    }
}
</script>
