<template>
    <main class="flex-fill d-flex align-items-center justify-content-center py-5">
        <div class="text-center">
            <i class="fa fa-spinner fa-spin fa-2x"></i>
            <p class="mt-3">驗證中，請稍候...</p>
        </div>
    </main>
</template>

<script setup>
import { onMounted } from "vue"
import { useRoute, useRouter } from "vue-router"
import api from "@/plugins/axios"
import Swal from "sweetalert2"

const route = useRoute()
const router = useRouter()

onMounted(async () => {
    const token = route.query.token
    if (!token) {
        Swal.fire({
            icon: "error",
            title: "驗證失敗",
            text: "缺少驗證 token",
            confirmButtonText: "前往登入"
        }).then(() => router.push("/login"))
        return
    }

    try {
        await api.get("/auth/verify", { params: { token } })
        Swal.fire({
            icon: "success",
            title: "驗證成功 🎉",
            text: "您的帳號已啟用，請重新登入。",
            timer: 5000,
            timerProgressBar: true,
            confirmButtonText: "前往登入"
        }).then(() => router.push("/login"))
    } catch (err) {
        Swal.fire({
            icon: "error",
            title: "驗證失敗",
            text: err.response?.data?.message || "連結無效或已過期",
            confirmButtonText: "前往登入"
        }).then(() => router.push("/login"))
    }
})
</script>
