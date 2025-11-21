<template>
  <div class="card shadow-sm text-center">
    <div class="card-body">
      <h2 class="h4 mb-3">歡迎回來，{{ memberName }}！</h2>
      <p class="text-muted">您還沒有選擇操作，請從下方快速入口開始：</p>

      <div class="row mt-4 g-3">
        <div class="col-md-6">
          <RouterLink
            to="/reservation"
            class="btn btn-outline-success w-100 py-3"
          >
            <i class="fa fa-calendar-check me-2"></i> 預約座位
          </RouterLink>
        </div>
        <div class="col-md-6">
          <RouterLink to="/member/info" class="btn btn-outline-dark w-100 py-3">
            <i class="fa fa-user me-2"></i> 管理會員資料
          </RouterLink>
        </div>
      </div>

      <hr class="my-4" />

      <p class="small text-muted">
        您也可以透過左側選單進一步查看歷史訂單與點數紀錄。
      </p>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import api from '@/plugins/axios'

const memberName = ref('會員')

async function fetchCurrentUser() {
  try {
    const res = await api.get('/users/me')
    memberName.value = res.data.nickname || res.data.email || '會員'
  } catch (err) {
    if (err.response && err.response.data) {
      const errData = err.response.data
      Swal.fire({
        icon: 'error',
        title: `${errData.error} (${errData.status})`,
        text: errData.message || '載入資料失敗',
      })
    } else {
      Swal.fire('錯誤', '無法連線到伺服器', 'error')
    }
  }
}

onMounted(fetchCurrentUser)
</script>

<style scoped>
.card {
  padding: 20px;
}

.btn {
  font-size: 1rem;
  font-weight: 500;
}
</style>
