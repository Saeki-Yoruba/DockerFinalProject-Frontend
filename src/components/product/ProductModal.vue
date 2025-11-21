<template>
    <teleport to="body">
        <div v-if="open" class="modal fade show d-block" style="background: rgba(0, 0, 0, 0.5)">
            <div class="modal-dialog modal-lg">
                <form class="modal-content bg-dark text-light" @submit.prevent="submit">
                    <div class="modal-header">
                        <h5 class="modal-title">
                            {{ mode === "create" ? "新增商品" : "編輯商品" }}
                        </h5>
                        <button type="button" class="btn-close btn-close-white" @click="close" aria-label="關閉"></button>
                    </div>

                    <div class="modal-body">
                        <div class="row g-3">
                            <!-- 左邊：文字欄位 -->
                            <div class="col-md-7">
                                <div class="mb-3">
                                    <label class="form-label">商品名稱 <span class="text-danger">*</span></label>
                                    <input v-model.trim="form.name" type="text"
                                        class="form-control bg-dark text-light border-secondary" required
                                        maxlength="100" placeholder="請輸入商品名稱" />
                                </div>

                                <!-- 🆕 新增2: 商品分類選擇下拉選單 -->
                                <div class="mb-3">
                                    <label class="form-label">商品分類 <span class="text-danger">*</span></label>
                                    <select v-model="form.categoryId"
                                        class="form-select bg-dark text-light border-secondary" required>
                                        <option value="">請選擇分類</option>
                                        <option v-for="category in categories" :key="category.id" :value="category.id">
                                            {{ category.categoryName }}
                                        </option>
                                    </select>
                                </div>

                                <!-- 商品描述 -->
                                <div class="mb-3">
                                    <label class="form-label">商品描述</label>
                                    <textarea v-model.trim="form.description"
                                        class="form-control bg-dark text-light border-secondary" rows="4"
                                        maxlength="255" placeholder="請輸入商品描述（選填）"></textarea>
                                    <div class="form-text">
                                        {{ form.description.length }}/255 字元
                                    </div>
                                </div>
                                <div class="mb-3">
                                    <label class="form-label">商品價格 <span class="text-danger">*</span></label>
                                    <div class="input-group">
                                        <span class="input-group-text bg-dark text-light border-secondary">$</span>
                                        <input v-model.number="form.price" type="number" min="0" step="10"
                                            class="form-control bg-dark text-light border-secondary" required
                                            placeholder="0.00" />
                                    </div>
                                </div>
                            </div>

                            <!-- 右邊：圖片上傳 -->
                            <div class="col-md-5">
                                <ImageUploader v-model:preview="form.image" :height="240" @clear="form.image = ''" />
                                <div class="form-text mt-2">
                                    選擇/拖放後會即時更新
                                </div>
                            </div>
                        </div>

                        <!-- 驗證訊息 -->
                        <div v-if="err" class="alert alert-warning mt-3 small">
                            {{ err }}
                        </div>
                    </div>

                    <div class="modal-footer">
                        <button type="button" class="btn btn-outline-light" @click="close">
                            取消
                        </button>
                        <button type="submit" class="btn btn-primary">
                            {{ mode === "create" ? "新增" : "儲存" }}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    </teleport>
</template>

<script setup>
import { reactive, ref, watch } from "vue"
import ImageUploader from "../util/ImageUploader.vue"

const props = defineProps({
    open: { type: Boolean, default: false }, // 控制 modal 顯示
    mode: {
        type: String,
        default: "create",
        validator: value => ['create', 'edit'].includes(value)
    },
    initial: {
        type: Object,
        default: () => ({})
    },
    categories: {
        type: Array,
        default: () => []
    }
})
const emit = defineEmits(["update:open", "submit"])

const form = reactive({ name: "", price: 0, description: "", image: "", categoryId: "" })
// 狀態
const error = ref("")
const submitting = ref(false)

// 監聽 initial 資料變化，重新初始化表單
watch([() => props.open, () => props.initial], ([isOpen, newValue]) => {
    if (isOpen && newValue) {
        initForm(newValue)
    }
}, { immediate: true, deep: true })

// 初始化表單
function initForm(data) {
    form.name = data.name || ""
    form.price = Number(data.price) || 0
    form.description = data.description || ""
    form.image = data.image || ""
    form.categoryId = data.categoryId || ""
    error.value = ""
}
// 取消操作
function close() {
    emit("update:open", false)
}

// 表單驗證
function validateForm() {
    // 重置錯誤訊息
    error.value = ""

    // 商品名稱驗證
    if (!form.name.trim()) {
        error.value = "請輸入商品名稱"
        return false
    }

    if (form.name.trim().length > 100) {
        error.value = "商品名稱不能超過 100 個字元"
        return false
    }

    // 分類驗證
    if (!form.categoryId) {
        error.value = "請選擇商品分類"
        return false
    }

    // 價格驗證
    const price = Number(form.price)
    if (isNaN(price) || price < 0) {
        error.value = "請輸入有效的商品價格（需大於等於 0）"
        return false
    }

    // 描述長度驗證
    if (form.description.length > 200) {
        error.value = "商品描述不能超過 200 個字元"
        return false
    }

    return true
}

// 提交表單
async function submit() {
    // 新增表單驗證
    if (!validateForm()) {
        return
    }

    submitting.value = true

    try {
        const payload = {
            name: form.name.trim(),
            price: Number(form.price),
            description: form.description.trim(),
            image: form.image,
            categoryId: parseInt(form.categoryId) // ← 確保是整數
        }

        console.log('提交商品資料:', payload)
        emit("submit", payload)

    } catch (err) {
        console.error('提交失敗:', err)
        error.value = "提交失敗，請稍後再試"
        submitting.value = false // ← 錯誤時重置狀態
    }
}

// 🔄 修改10: 監聽 open 狀態變化，關閉時重置 submitting
watch(() => props.open, (isOpen) => {
    if (!isOpen) {
        submitting.value = false
    }
})
</script>
