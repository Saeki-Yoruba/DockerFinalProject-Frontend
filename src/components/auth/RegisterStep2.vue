<template>
    <div class="card shadow-sm text-center">
        <div class="card-body">
            <h2 class="h5 mb-3">📩 驗證信已寄出</h2>
            <p class="text-muted">
                我們已將驗證信寄至 <strong>{{ email }}</strong><br />
                請至信箱點擊驗證連結，完成帳號啟用。
            </p>

            <div class="mt-4">
                <RouterLink to="/login" class="btn btn-success">
                    <i class="fa fa-sign-in-alt me-1"></i> 前往登入
                </RouterLink>
            </div>
        </div>
    </div>
</template>

<script setup>

defineProps({
    email: {
        type: String,
        default: "example@mail.com"
    }
})

</script>
