<template>
    <teleport to="body">
        <div v-if="open" class="modal fade show d-block" style="background:rgba(0,0,0,.5); display: flex; align-items: center; justify-content: center;">
        <div class="modal-dialog modal-dialog-centered" style="min-width: 400px;">
            <div class="modal-content bg-dark text-light">
            <div class="modal-header">
                <h5 class="modal-title">新增桌位</h5>
                <button type="button" class="btn-close btn-close-white" @click="close"></button>
            </div>
            <div class="modal-body">
                <div class="mb-2">
                <label class="form-label">桌號</label>
                <input type="number" v-model.number="tableId" class="form-control" placeholder="輸入桌號">
                </div>
                <div class="mb-2">
                <label class="form-label">座位數</label>
                <input type="number" v-model.number="capacity" class="form-control" placeholder="輸入座位數">
                </div>
            </div>
            <div class="modal-footer">
                <button class="btn btn-secondary btn-sm" @click="close">取消</button>
                <button class="btn btn-primary btn-sm" @click="submit">新增</button>
            </div>
            </div>
        </div>
        </div>
    </teleport>
</template>

<script setup>
import { ref, watch, defineProps, defineEmits } from 'vue'

const props = defineProps({
    modelValue: { type: Boolean, default: false }
})
const emit = defineEmits(['update:modelValue', 'table-added'])

const open = ref(props.modelValue)
const tableId = ref(null)
const capacity = ref(2)

watch(() => props.modelValue, val => open.value = val)
watch(open, val => emit('update:modelValue', val))

function close() {
    open.value = false
}

async function submit() {
    if (!tableId.value || !capacity.value) {
        alert('請填入桌號與座位數')
        return
    }

    try {
        const response = await fetch('/api/restaurantTable/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tableId: tableId.value, capacity: capacity.value })
        })
        if (!response.ok) throw new Error('新增桌位失敗')
        const newTable = await response.json()
        emit('table-added', newTable)
        close()
        tableId.value = null
        capacity.value = 2
    } catch (err) {
        alert(err.message)
    }
}
</script>