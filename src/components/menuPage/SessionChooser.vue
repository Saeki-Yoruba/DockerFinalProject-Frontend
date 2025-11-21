<template>
    <teleport to="body">
        <div class="session-mask d-flex align-items-center justify-content-center">
            <div class="card p-4 shadow-lg session-card">
                <h5 class="mb-4 text-center fw-bold">請選擇身份以繼續點餐</h5>

                <!-- 匿名 -->
                <div class="mb-1">
                    <label class="form-label fw-semibold">匿名暱稱</label>
                    <input v-model.trim="guestName" type="text" class="form-control" placeholder="輸入暱稱後繼續" />
                    <button class="btn btn-dark w-100 mt-3" :disabled="!guestName" @click="chooseGuest">
                        <i class="fa fa-user-secret me-1"></i> 使用匿名
                    </button>
                </div>

                <!-- 分隔線 -->
                <div class="divider my-3">
                    <span class="divider-text">或</span>
                </div>

                <!-- 會員登入 -->
                <RouterLink :to="`/login?redirect=/menu&groupId=${groupId}`" class="btn btn-outline-primary"
                    @click="session.setGroup(groupId)">
                    <i class="fa fa-user me-1"></i> 會員登入
                </RouterLink>
            </div>
        </div>
    </teleport>
</template>

<script setup>
import { ref } from "vue"
import { RouterLink, useRoute } from "vue-router"
import { useSessionStore } from "@/stores/sessionStore"
import api from '@/plugins/axios'

const session = useSessionStore()
const route = useRoute()

const guestName = ref("")
const groupId = route.query.groupId || ""

// 選匿名
async function chooseGuest() {
    if (!guestName.value || !groupId) return

    try {
        const { data } = await api.post(`/temp-user/${groupId}`, {
            nickname: guestName.value,
        })

        if (data?.success) {
            const dto = data.data

            // 一次更新匿名 session 狀態
            session.setTempUser(dto)

            // 關閉遮罩
            session.hideChooser()

            Swal.fire({
                icon: "success",
                title: "建立成功",
                text: `匿名用戶「${dto.nickname}」已加入群組！`,
                timer: 1500,
                showConfirmButton: false,
            })
        } else {
            Swal.fire({
                icon: "error",
                title: "建立失敗",
                text: data?.message || "建立匿名用戶失敗",
            })
        }
    } catch (err) {
        console.error("❌ API 請求錯誤:", err)
        const resp = err.response?.data
        Swal.fire({
            icon: "error",
            title: `${resp?.error || "伺服器錯誤"} (${err.response?.status || "N/A"})`,
            text: resp?.message || "建立匿名用戶失敗，請稍後再試",
        })
    }
}

</script>

<style scoped>
.session-mask {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.65);
    z-index: 2000;
}

.session-card {
    max-width: 420px;
    width: 100%;
    background: #111827;
    border: 1px solid #1f2937;
    border-radius: 12px;
    color: #e5e7eb;
}

.divider {
    position: relative;
    text-align: center;
    border-top: 1px solid #374151;
}

.divider-text {
    position: absolute;
    top: -0.7em;
    left: 50%;
    transform: translateX(-50%);
    background: #111827;
    padding: 0 10px;
    color: #9ca3af;
    font-size: 0.85rem;
}
</style>
