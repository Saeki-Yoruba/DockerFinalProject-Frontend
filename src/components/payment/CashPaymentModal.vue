<template>
    <div class="modal fade show d-block" style="background:rgba(0,0,0,.5);">
        <div class="modal-dialog">
            <div class="modal-content bg-dark text-light">
                <div class="modal-header">
                    <h5 class="modal-title">現金收款 - 桌位 {{ table }}</h5>
                    <button type="button" class="btn-close btn-close-white" @click="$emit('close')"></button>
                </div>
                <div class="modal-body">
                    <div class="mb-2">應收：
                        <span class="fw-bold text-info">{{ formatCurrency(total) }}</span>
                    </div>
                    <div class="input-group">
                        <span class="input-group-text bg-secondary border-secondary text-light">實收</span>
                        <input v-model.number="amount" type="number" min="0"
                            class="form-control bg-dark text-light border-secondary">
                    </div>
                    <div class="mt-3">
                        找零：
                        <span class="fw-bold">{{ formatCurrency(Math.max((amount || 0) - total, 0)) }}</span>
                    </div>
                </div>
                <div class="modal-footer">
                    <button class="btn btn-outline-light" @click="$emit('close')">取消</button>
                    <button class="btn btn-success" :disabled="(amount || 0) < total" @click="confirmPay">
                        確認收款
                    </button>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, watch } from "vue"
// 移除 useToast，因為不再需要在這裡顯示訊息
// import { useToast } from "vue-toastification"

const props = defineProps({
    table: String,
    total: Number,
    open: Boolean
})
const emit = defineEmits(["close", "confirm"])

// 移除 toast
// const toast = useToast()
const amount = ref(0)

watch(() => props.open, (val) => {
    if (val) amount.value = props.total || 0
})

function formatCurrency(n) {
    return new Intl.NumberFormat("zh-TW", { style: "currency", currency: "TWD" }).format(Number(n || 0))
}

function confirmPay() {
    // 只發送確認事件，讓父組件處理實際的收款邏輯和結果顯示
    emit("confirm", { table: props.table, amount: amount.value })
}
</script>