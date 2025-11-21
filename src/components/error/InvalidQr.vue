<template>
    <div class="container text-center py-5">
        <div class="card shadow-sm p-4 mx-auto" style="max-width: 480px;">
            <div class="mb-3">
                <i class="fa fa-qrcode fa-3x text-danger"></i>
            </div>
            <h2 class="h5 fw-bold text-danger">QR Code 無效</h2>
            <p class="text-muted">
                找不到對應的訂單群組，或 QR Code 已過期。<br />
                請重新掃描餐廳提供的 QR Code。
            </p>

            <RouterLink to="/" class="btn btn-primary mt-3">
                <i class="fa fa-home me-1"></i> 回到首頁
            </RouterLink>
        </div>
    </div>
</template>

<script setup>
import { RouterLink } from "vue-router"
</script>

<style scoped>
.card {
    border-radius: 12px;
}
</style>
