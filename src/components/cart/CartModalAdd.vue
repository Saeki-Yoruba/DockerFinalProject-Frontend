<script setup>
import { ref, watch, nextTick, onMounted } from "vue"
import { Modal } from "bootstrap"
import api from "@/plugins/axios"
import { useSessionStore } from "@/stores/sessionStore"
import { useToast } from "vue-toastification"

const props = defineProps({
    item: { type: Object, default: () => ({}) },
    show: { type: Boolean, default: false }
})
const emit = defineEmits(["close", "updated"])

const session = useSessionStore()
const toast = useToast()

const modalRef = ref(null)
let modalInstance = null
const quantity = ref(1)
const note = ref("")

onMounted(async () => {
    await nextTick()
    if (modalRef.value) modalInstance = new Modal(modalRef.value)
})

watch(() => props.show, async (val) => {
    if (!modalInstance) {
        await nextTick()
        if (modalRef.value) modalInstance = new Modal(modalRef.value)
    }
    if (!modalInstance) return
    if (val) {
        quantity.value = 1
        note.value = ""
        modalInstance.show()
    } else {
        modalInstance.hide()
    }
}, { immediate: true })

const close = () => emit("close")

// 送出加點
const addOrder = async () => {
    try {
        const payload = {
            items: [{
                productId: props.item.id,
                quantity: quantity.value,
                note: note.value
            }],
            note: "加點"
        }

        const { data } = await api.post(`/customer/order/${session.groupId}/add-order`, payload, {
            params: {
                userType: session.isGuest ? "TEMP" : "REGISTERED",
                userId: session.isGuest ? session.tempUserId : session.user?.id
            }
        })

        if (data.success) {
            toast.success(data.message || "加點成功")
            emit("updated")
            close()
        } else {
            toast.error(data.message || "加點失敗")
        }
    } catch (err) {
        console.error("❌ 加點失敗:", err)
        toast.error("伺服器錯誤，請稍後再試")
    }
}

const increase = () => { quantity.value++ }
const decrease = () => { if (quantity.value > 1) quantity.value-- }
</script>

<template>
    <div class="modal fade" tabindex="-1" ref="modalRef">
        <div class="modal-dialog modal-lg modal-dialog-centered">
            <div class="modal-content overflow-hidden">
                <div class="modal-header border-0">
                    <button type="button" class="btn-close" @click="close"></button>
                </div>

                <div class="modal-body pt-0">
                    <!-- 桌機：左圖右文 -->
                    <div class="d-none d-md-flex flex-row align-items-start gap-4">
                        <!-- 左圖 -->
                        <div v-if="item?.image" class="square-img-wrapper rounded shadow-sm flex-shrink-0">
                            <img :src="item.image" :alt="item?.name || 'item image'" />
                        </div>

                        <!-- 右文 -->
                        <div class="flex-grow-1 ps-3">
                            <h5 class="modal-title fw-semibold mb-2">{{ item?.name }}</h5>
                            <div class="text-muted fw-semibold mb-2" v-if="item?.price">NT$ {{ item.price }}</div>
                            <p class="text-secondary small mb-3" v-if="item?.description">{{ item.description }}</p>

                            <!-- 數量 -->
                            <div class="mb-3">
                                <label class="form-label d-block">數量</label>
                                <div class="input-group" style="max-width: 220px;">
                                    <button class="btn btn-outline-secondary" type="button" @click="decrease">−</button>
                                    <span class="form-control text-center bg-white">{{ quantity }}</span>
                                    <button class="btn btn-outline-secondary" type="button" @click="increase">＋</button>
                                </div>
                            </div>

                            <!-- 備註 -->
                            <div class="mb-4">
                                <label class="form-label">備註</label>
                                <textarea class="form-control" v-model="note" rows="3"
                                    placeholder="例如：去冰、少糖、不要香菜…"></textarea>
                            </div>

                            <!-- 按鈕 -->
                            <div class="d-flex justify-content-end gap-2">
                                <button type="button" class="btn btn-outline-secondary" @click="close">取消</button>
                                <button type="button" class="btn btn-primary" @click="addOrder">
                                    <i class="fa-solid fa-cart-plus me-1"></i> 確認加點
                                </button>
                            </div>
                        </div>
                    </div>

                    <!-- 手機：上圖下文 -->
                    <div class="d-flex d-md-none flex-column">
                        <div v-if="item?.image" class="image-header" :style="{ backgroundImage: `url(${item.image})` }">
                        </div>

                        <div class="content-col-mobile">
                            <h5 class="modal-title mb-1">{{ item?.name }}</h5>
                            <div class="text-muted fw-semibold mb-2" v-if="item?.price">NT$ {{ item.price }}</div>
                            <p class="text-secondary small mb-3" v-if="item?.description">{{ item.description }}</p>

                            <!-- 數量 -->
                            <div class="mb-3">
                                <label class="form-label d-block">數量</label>
                                <div class="input-group" style="max-width: 220px;">
                                    <button class="btn btn-outline-secondary" type="button" @click="decrease">−</button>
                                    <span class="form-control text-center bg-white">{{ quantity }}</span>
                                    <button class="btn btn-outline-secondary" type="button" @click="increase">＋</button>
                                </div>
                            </div>

                            <!-- 備註 -->
                            <div class="mb-3">
                                <label class="form-label">備註</label>
                                <textarea class="form-control" v-model="note" rows="3"
                                    placeholder="例如：去冰、少糖、不要香菜…"></textarea>
                            </div>

                            <!-- 按鈕 -->
                            <div class="d-flex justify-content-end gap-2">
                                <button type="button" class="btn btn-outline-secondary" @click="close">取消</button>
                                <button type="button" class="btn btn-primary" @click="addOrder">
                                    <i class="fa-solid fa-cart-plus me-1"></i> 確認加點
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    </div>
</template>

<style scoped>
.square-img-wrapper {
    aspect-ratio: 1 / 1;
    width: 100%;
    max-width: 300px;
    overflow: hidden;
    background: #f7f7f7;
}

.square-img-wrapper img {
    width: 100%;
    height: 100%;
    object-fit: cover;
}

.image-header {
    width: 100%;
    height: 200px;
    background-size: cover;
    background-position: center;
}

.modal-content {
    overflow: hidden;
}

@media (max-width: 767.98px) {
    .modal-body {
        padding: 0;
    }

    .modal-header {
        position: absolute;
        top: 0;
        right: 0;
        z-index: 5;
        padding: .5rem;
    }

    .btn-close {
        filter: invert(1) grayscale(100%) brightness(200%);
    }

    .content-col-mobile {
        padding: 0.75rem 1rem 1.25rem;
    }
}

@media (min-width: 768px) {
    .content-col {
        padding-right: .25rem;
    }
}
</style>
