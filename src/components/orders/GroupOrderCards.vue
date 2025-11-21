<script setup>
const props = defineProps({
    orders: { type: Array, default: () => [] }
})

// 顯示使用者
const displayUser = (o) => {
    if (o.userNickname) return o.userNickname
    if (o.tempUser?.nickname) return o.tempUser.nickname
    return "—"
}

// 時間格式化
const formatDate = (iso) => {
    if (!iso) return ""
    try {
        const d = new Date(iso)
        const p = (n) => String(n).padStart(2, "0")
        return `${d.getFullYear()}/${p(d.getMonth() + 1)}/${p(d.getDate())} ${p(
            d.getHours()
        )}:${p(d.getMinutes())}`
    } catch {
        return ""
    }
}

// 出餐狀態 (先寫死)
const renderCookStatus = (o) => ("製作中")
</script>

<template>
    <div>
        <div v-for="o in orders" :key="o.orderId" class="card shadow-sm mb-3">
            <div class="card-body">
                <!-- 訂單頭 -->
                <div class="d-flex align-items-start justify-content-between mb-2">
                    <div>
                        <div class="fw-semibold">
                            {{ displayUser(o) }}
                            <span v-if="o.userType === 'TEMP'" class="badge text-bg-secondary ms-1">訪客</span>
                        </div>
                        <div class="text-muted small">{{ formatDate(o.createdAt) }}</div>
                    </div>
                </div>

                <!-- 品項 -->
                <ul class="list-unstyled small mb-2">
                    <li v-for="it in o.orderItems" :key="it.id" class="d-flex justify-content-between">
                        <div class="text-truncate">
                            <span class="fw-semibold">{{ it.products?.name }}</span>
                            × {{ it.quantity }}
                            <span v-if="it.note" class="text-secondary">
                                （{{ it.note }}）
                            </span>
                        </div>
                        <span class="text-muted">NT$ {{ it.subtotal }}</span>
                    </li>
                </ul>

                <!-- 出餐狀況 -->
                <div class="mb-2">
                    <span class="badge" :class="o.submittedAt ? 'text-bg-success' : 'text-bg-primary'">
                        {{ renderCookStatus(o) }}
                    </span>
                </div>

                <!-- 金額 -->
                <div class="d-flex justify-content-between">
                    <div class="fw-semibold">訂單金額</div>
                    <div class="fw-bold">NT$ {{ o.totalAmount }}</div>
                </div>
            </div>
        </div>
    </div>
</template>

<style scoped>
.card-body {
    padding: 0.75rem 1rem;
}

ul li {
    line-height: 1.4;
}
</style>
