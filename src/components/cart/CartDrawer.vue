<script setup>
import { computed } from "vue"
import api from "@/plugins/axios"
import { useToast } from "vue-toastification"
import { useSessionStore } from "@/stores/sessionStore"
import { useRouter } from "vue-router"

const props = defineProps({
    show: Boolean,
    items: {
        type: Array,
        default: () => []
    },
    total: Number
})

const emit = defineEmits(["close", "edit", "remove"])

const toast = useToast()
const session = useSessionStore()
const router = useRouter()

// 分組：依 userId 分
const groupedItems = computed(() => {
    return props.items.reduce((acc, it) => {
        const uid = it.userId || "guest"
        if (!acc[uid]) acc[uid] = []
        acc[uid].push(it)
        return acc
    }, {})
})

// 計算單一使用者小計
const userSubtotal = (userItems) =>
    userItems.reduce((sum, it) => sum + it.price * it.quantity, 0)

// ---- 送出訂單 ----
const submitOrder = async () => {
    if (!session.groupId) {
        toast.error("群組 ID 不存在，無法送出")
        return
    }

    Swal.fire({
        icon: "warning",
        title: "確定要送出訂單嗎？",
        text: "送出後會將全部的訂單送出且不可修改！",
        showCancelButton: true,
        confirmButtonText: "確定送出",
        cancelButtonText: "取消"
    }).then(async (result) => {
        if (!result.isConfirmed) return

        try {
            const { data } = await api.post(
                `/customer/order/${session.groupId}/submit-first`,
                {},
                {
                    params: {
                        userType: session.isGuest ? "TEMP" : "REGISTERED",
                        userId: session.isGuest ? session.tempUserId : session.user?.id,
                    },
                }
            )

            if (data.success === "true" || data.success === true) {
                await Swal.fire({
                    icon: "success",
                    title: "送出成功",
                    text: data.message || "訂單已送出！",
                    timer: 1500,
                    showConfirmButton: false
                })
                emit("close")
                router.push(`/group-order/${session.groupId}`)
            } else {
                Swal.fire("失敗", data.message || "送出失敗", "error")
            }
        } catch (err) {
            console.error("❌ 送出訂單失敗:", err)
            Swal.fire("錯誤", "伺服器錯誤，請稍後再試", "error")
        }
    })
}
</script>

<template>
    <transition name="slide">
        <div v-if="show" class="cart-drawer shadow-lg">
            <div class="cart-header d-flex justify-content-between align-items-center p-3 border-bottom">
                <h5 class="mb-0">購物車</h5>
                <button class="btn-close" @click="$emit('close')"></button>
            </div>

            <div class="cart-body p-3">
                <!-- 空購物車 -->
                <div v-if="items.length === 0" class="text-center text-muted py-5">
                    購物車是空的
                </div>

                <!-- 有資料 -->
                <div v-else>
                    <!-- 依照使用者分組 -->
                    <div v-for="(userItems, userId) in groupedItems" :key="userId" class="p-2 mb-3 rounded user-block">
                        <h6 class="fw-bold mb-2">
                            {{ userItems[0].userName || "匿名用戶" }}
                        </h6>

                        <ul class="list-group mb-2">
                            <li v-for="it in userItems" :key="it.cartItemId"
                                class="list-group-item d-flex justify-content-between align-items-center">
                                <div>
                                    {{ it.name }} x{{ it.quantity }}
                                    <div class="text-muted small">{{ it.note }}</div>
                                </div>
                                <div class="text-end">
                                    <!-- 只有自己的訂單才顯示 -->
                                    <button
                                        v-show="String(it.userId) === String(session.isGuest ? session.tempUserId : session.user?.id)"
                                        class="btn btn-sm btn-outline-secondary me-1" @click="$emit('edit', it)">
                                        修改
                                    </button>
                                    <button
                                        v-show="String(it.userId) === String(session.isGuest ? session.tempUserId : session.user?.id)"
                                        class="btn btn-sm btn-outline-danger" @click="$emit('remove', it.productId)">
                                        刪除
                                    </button>
                                </div>
                            </li>
                        </ul>

                        <div class="d-flex justify-content-between fw-bold mb-2 px-1">
                            <span>小計：</span>
                            <span>{{ userSubtotal(userItems) }} 元</span>
                        </div>
                    </div>

                    <!-- 全部總計 -->
                    <div class="d-flex justify-content-between fw-bold mb-3 border-top pt-2">
                        <span>總計：</span>
                        <span>{{ total }} 元</span>
                    </div>

                    <div class="d-grid gap-2">
                        <button class="btn btn-success" @click="submitOrder">
                            送出訂單
                        </button>
                    </div>
                </div>
            </div>
        </div>
    </transition>
</template>


<style scoped>
.cart-drawer {
    position: fixed;
    top: 0;
    right: 0;
    width: 320px;
    height: 100%;
    background: #fff;
    z-index: 1050;
    overflow-y: auto;
}

.user-block {
    background-color: #f8f9fa;
}

/* ---- 動畫效果 ---- */
.slide-enter-active,
.slide-leave-active {
    transition: transform 0.3s ease;
}

.slide-enter-from {
    transform: translateX(100%);
    /* 初始在螢幕右外 */
}

.slide-enter-to {
    transform: translateX(0);
    /* 滑進來 */
}

.slide-leave-from {
    transform: translateX(0);
    /* 原位 */
}

.slide-leave-to {
    transform: translateX(100%);
    /* 滑出去 */
}
</style>
