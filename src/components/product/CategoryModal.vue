<template>
    <div class="modal-backdrop">
        <div class="modal-box bg-dark text-light p-3 rounded shadow">
            <h5 class="mb-3">{{ mode === 'create' ? '新增分類' : '編輯分類' }}</h5>

            <!-- 分類名稱 -->
            <input v-model="form.categoryName" class="form-control bg-secondary text-light mb-3" placeholder="輸入分類名稱" />

            <!-- 狀態 (只有編輯時出現) -->
            <div v-if="mode === 'edit'" class="mb-3">
                <label class="form-label">狀態</label>
                <select v-model="form.isActive" class="form-select bg-secondary text-light">
                    <option :value="true">啟用</option>
                    <option :value="false">停用</option>
                </select>
            </div>

            <!-- 按鈕 -->
            <div class="text-end">
                <button class="btn btn-secondary btn-sm me-2" @click="$emit('cancel')">取消</button>
                <button class="btn btn-primary btn-sm" @click="$emit('submit', form)">
                    {{ mode === 'create' ? '新增' : '更新' }}
                </button>
            </div>
        </div>
    </div>
</template>

<script setup>
import { reactive, watch } from 'vue'

const props = defineProps({
    mode: { type: String, default: 'create' }, // create / edit
    initial: { type: Object, default: () => ({ categoryName: '', isActive: true }) }
})

const form = reactive({ ...props.initial })

// 如果父層傳入的 initial 改變 → 同步 form
watch(() => props.initial, v => Object.assign(form, v), { deep: true })
</script>

<style scoped>
.modal-backdrop {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.6);
    display: flex;
    align-items: center;
    justify-content: center;
}

.modal-box {
    width: 400px;
}
</style>
