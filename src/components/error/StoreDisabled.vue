<template>
  <div class="d-flex align-items-center justify-content-center vh-100 bg-light">
    <div class="text-center p-4">
      <i class="fa-solid fa-store-slash fa-5x text-danger mb-3"></i>
      <h1 class="fw-bold text-danger">商店已停用</h1>
      <p class="text-muted fs-5 mb-4">
        此商店目前暫停營業，您暫時無法進行點餐或瀏覽服務。
      </p>
      <RouterLink to="/" class="btn btn-outline-dark">
        <i class="fa fa-home me-2"></i> 回首頁
      </RouterLink>
    </div>
  </div>
</template>

<style scoped>
.vh-100 {
  height: 100vh;
}
</style>
