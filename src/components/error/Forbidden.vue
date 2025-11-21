<template>
    <div class="d-flex align-items-center justify-content-center vh-100 bg-dark text-light">
        <div class="text-center">
            <h1 class="display-1 fw-bold text-danger">403</h1>
            <p class="fs-4 mb-3">🚫 無權限存取此頁面</p>
            <p class="text-muted mb-4">
                您的帳號沒有足夠的權限，請聯繫管理員或嘗試切換身份。
            </p>
            <RouterLink to="/" class="btn btn-outline-light">
                <i class="fa fa-home me-2"></i> 回到首頁
            </RouterLink>
        </div>
    </div>
</template>

<style scoped>
.vh-100 {
    height: 100vh;
}
</style>
