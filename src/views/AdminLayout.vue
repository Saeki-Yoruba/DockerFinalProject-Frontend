<script setup>
import { RouterLink, RouterView, useRouter } from 'vue-router'
import { useSessionStore } from '@/stores/sessionStore'
import Swal from 'sweetalert2'

const session = useSessionStore()
const router = useRouter()

function logout() {
  Swal.fire({
    icon: 'question',
    title: '確定要登出嗎？',
    showCancelButton: true,
    confirmButtonText: '登出',
    cancelButtonText: '取消',
  }).then((result) => {
    if (result.isConfirmed) {
      session.logout()
      router.push('/')
      Swal.fire('已登出', '您已成功登出系統', 'success')
    }
  })
}
</script>

<template>
  <div class="d-flex min-vh-100">
    <!-- Sidebar -->
    <aside class="sidebar bg-dark text-white d-flex flex-column p-3 min-vh-100">
      <h4 class="fw-bold mb-3">管理後台</h4>

      <!-- 主選單 -->
      <ul class="nav flex-column flex-grow-1">
        <li class="nav-item">
          <RouterLink to="/admin/" class="nav-link text-white">
            <i class="fa fa-home me-2"></i> 儀表板
          </RouterLink>
        </li>
        <li class="nav-item">
          <RouterLink to="/admin/rbac" class="nav-link text-white">
            <i class="fa fa-user-shield me-2"></i> 權限綁定
          </RouterLink>
        </li>
        <li class="nav-item">
          <RouterLink to="/admin/permissions" class="nav-link text-white">
            <i class="fa fa-key me-2"></i> 權限管理
          </RouterLink>
        </li>
        <li class="nav-item">
          <RouterLink to="/admin/roles" class="nav-link text-white">
            <i class="fa fa-id-badge me-2"></i> 角色管理
          </RouterLink>
        </li>
        <li class="nav-item">
          <RouterLink to="/admin/users" class="nav-link text-white">
            <i class="fa fa-users me-2"></i> 使用者管理
          </RouterLink>
        </li>
        <li class="nav-item">
          <RouterLink to="/admin/store" class="nav-link text-white">
            <i class="fa fa-store me-2"></i> 商店設定
          </RouterLink>
        </li>
      </ul>

      <!-- 登出按鈕 (固定在最下方) -->
      <div class="logout-btn mt-auto">
        <button @click="logout" class="btn btn-outline-danger w-100">
          <i class="fa fa-sign-out-alt me-2"></i> 登出
        </button>
      </div>
    </aside>

    <!-- Main Content -->
    <main class="flex-grow-1 p-4 bg-light">
      <header class="d-flex justify-content-between align-items-center mb-4"></header>
      <Transition enter-active-class="animate__animated animate__fadeIn"
        leave-active-class="animate__animated animate__fadeOut" mode="out-in">
        <RouterView />
      </Transition>
    </main>
  </div>
</template>

<style scoped>
.sidebar {
  width: 230px;
  flex-shrink: 0;
  font-size: 1.5rem;
}

.nav-link {
  color: #ccc;
  font-size: 1rem;
  padding: 10px 14px;
  border-radius: 6px;
  /* 讓按鈕有圓角 */
  transition: all 0.25s ease;
  /* 平滑過渡 */
}

.nav-link:hover {
  background: linear-gradient(90deg, #495057, #343a40);
  /* 漸層背景 */
  color: #fff;
  transform: translateX(4px);
  /* 微微往右滑動 */
  box-shadow: inset 3px 0 0 #0d6efd;
  /* 左側高亮藍條 */
}

.logout-btn {
  margin-top: auto;
}
</style>
