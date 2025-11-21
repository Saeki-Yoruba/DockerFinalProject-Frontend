<template>
    <teleport to="body">
        <div v-if="open" class="modal fade show d-block" tabindex="-1" style="background: rgba(0,0,0,0.5);">
            <div class="modal-dialog">
                <div class="modal-content bg-dark text-light border-secondary">
                    <!-- Header -->
                    <div class="modal-header border-secondary">
                        <h5 class="modal-title">
                            {{ mode === 'create' ? '新增公休日' : '編輯公休日' }}
                        </h5>
                        <button type="button" class="btn-close btn-close-white"
                            @click="emit('update:open', false)"></button>
                    </div>

                    <!-- Body -->
                    <div class="modal-body">
                        <form @submit.prevent="handleSubmit">
                            <div class="mb-3">
                                <label class="form-label">日期</label>
                                <input type="date" v-model="form.holidayDate" required
                                    class="form-control bg-dark text-light border-secondary" />
                            </div>

                            <div class="mb-3 form-check">
                                <input id="isRecurring" type="checkbox" class="form-check-input"
                                    v-model="form.isRecurring" />
                                <label class="form-check-label" for="isRecurring">是否每年重複</label>
                            </div>

                            <div class="mb-3">
                                <label class="form-label">原因</label>
                                <textarea v-model="form.reason" maxlength="200"
                                    class="form-control bg-dark text-light border-secondary"></textarea>
                            </div>

                            <div class="text-end">
                                <button type="button" @click="emit('update:open', false)"
                                    class="btn btn-outline-light me-2">
                                    取消
                                </button>
                                <button type="submit" class="btn btn-primary">
                                    {{ mode === 'create' ? '新增' : '更新' }}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    </teleport>
</template>

<script setup>
import { reactive, watch } from 'vue'

const props = defineProps({
    open: { type: Boolean, default: false },
    mode: { type: String, default: 'create' },
    initial: { type: Object, default: null },
    tableOptions: { type: Array, default: () => [] }
})
const emit = defineEmits(['update:open', 'submit'])

const form = reactive({
    holidayDate: '',
    isRecurring: false,
    reason: ''
})

watch(() => props.initial, val => {
    if (val) {
        form.holidayDate = val.holidayDate
        form.isRecurring = val.isRecurring
        form.reason = val.reason
    } else {
        form.holidayDate = ''
        form.isRecurring = false
        form.reason = ''
    }
}, { immediate: true })


watch(() => props.open, val => {
    if (val) {
        if (props.initial) {
            form.holidayDate = props.initial.holidayDate
            form.isRecurring = props.initial.isRecurring
            form.reason = props.initial.reason
        } else {
            form.holidayDate = ''
            form.isRecurring = false
            form.reason = ''
        }
    }
})

function handleSubmit() {
    emit('submit', { ...form })
    emit('update:open', false)
}
</script>