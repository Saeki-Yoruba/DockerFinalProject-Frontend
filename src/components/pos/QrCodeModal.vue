<template>
    <div v-if="show" class="modal fade show d-block" style="background:rgba(0,0,0,.5);">
        <div class="modal-dialog">
            <div class="modal-content bg-dark text-light">
                <div class="modal-header">
                    <h5 class="modal-title">新增 QR 碼</h5>
                    <button type="button" class="btn-close btn-close-white" @click="$emit('close')"></button>
                </div>
                <div class="modal-body">
                    <label class="form-label">選擇桌號</label>
                    <select v-model="selectedTable" class="form-select bg-dark text-light border-secondary">
                        <option disabled value="">請選擇桌號</option>
                        <option v-for="t in tables" :key="t" :value="t">{{ t }}</option>
                    </select>
                </div>
                <div class="modal-footer">
                    <button class="btn btn-outline-light" @click="$emit('close')">取消</button>
                    <button class="btn btn-success" :disabled="!selectedTable" @click="$emit('create', selectedTable)">
                        確認產生
                    </button>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref } from "vue"

const props = defineProps({
    show: Boolean,
    tables: { type: Array, default: () => [] }
})
const selectedTable = ref("")
</script>
