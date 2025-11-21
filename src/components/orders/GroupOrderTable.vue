<template>
    <div class="table-responsive compact-table">
        <table class="table table-sm align-middle small mb-0">
            <thead class="table-light">
                <tr>
                    <th style="width:160px;">下單者</th>
                    <th style="width:250px;">品項</th>
                    <th style="width:160px;">出餐狀況</th>
                    <th class="text-end" style="width:110px;">總額</th>
                </tr>
            </thead>

            <tbody>
                <tr v-for="o in orders" :key="o.orderId">
                    <!-- 下單者 -->
                    <td>
                        <div class="fw-semibold text-truncate">
                            {{ o.userNickname || "—" }}
                            <span v-if="o.userType === 'TEMP'" class="badge text-bg-secondary ms-1">
                                訪客
                            </span>
                            <span v-else-if="o.userType === 'REGISTERED'" class="badge text-bg-primary ms-1">
                                會員
                            </span>
                        </div>
                        <div class="text-muted small">{{ formatDate(o.createdAt) }}</div>
                    </td>

                    <!-- 品項 -->
                    <td>
                        <ul class="list-unstyled mb-0">
                            <li v-for="it in o.orderItems" :key="it.id" class="d-flex justify-content-between">
                                <div class="text-truncate me-2">
                                    <span class="fw-semibold">{{ it.products?.name }}</span>
                                    × {{ it.quantity }}
                                    <span v-if="it.note" class="text-secondary">（{{ it.note }}）</span>
                                </div>
                            </li>
                        </ul>
                    </td>

                    <!-- 出餐狀況 -->
                    <td>
                        <span class="badge d-inline-flex justify-content-center"
                            :class="o.status ? 'text-bg-success' : 'text-bg-primary'">
                            {{ o.status || "製作中" }}
                        </span>
                    </td>

                    <!-- 總額 -->
                    <td class="text-end fw-semibold">NT$ {{ o.totalAmount }}</td>
                </tr>
            </tbody>
        </table>
    </div>
</template>

<script setup>
import { onMounted } from "vue"

const props = defineProps({
    orders: { type: Array, default: () => [] }
})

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

onMounted(() => {
    console.log("📋 訂單下單者資訊：")
    props.orders.forEach(o => {
        console.log(
            `OrderID=${o.orderId} | userType=${o.userType} | userId=${o.userId} | userNickname=${o.userNickname}`
        )
    })
})
</script>

<style scoped>
.compact-table :deep(th),
.compact-table :deep(td) {
    padding: 0.4rem 0.5rem;
}

.compact-table :deep(table) {
    font-size: 0.9rem;
}

td ul>li {
    line-height: 1.25;
}
</style>
