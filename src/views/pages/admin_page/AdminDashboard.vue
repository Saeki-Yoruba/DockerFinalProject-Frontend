<template>
  <main class="flex-grow-1 p-4 bg-light">
    <header class="d-flex justify-content-between align-items-center mb-4">
      <h2>系統儀表板</h2>
      <small class="text-muted">
        歡迎回來，{{ me?.nickname || '管理員' }}！
      </small>
    </header>

    <!-- 概況卡片 -->
    <div class="row g-3 mb-4">
      <div class="col-md-3" v-for="card in cards" :key="card.title">
        <div class="card text-center shadow-sm">
          <div class="card-body">
            <i :class="card.icon" class="fa-2x mb-2"></i>
            <h5 class="card-title">{{ card.title }}</h5>
            <p class="fs-4 fw-bold">{{ card.value }}</p>
          </div>
        </div>
      </div>
    </div>

    <!-- 快速入口 -->
    <h4 class="mb-3">快速入口</h4>
    <div class="row g-3 mb-4">
      <div class="col-md-4" v-for="link in quickLinks" :key="link.title">
        <RouterLink :to="link.to" class="card text-decoration-none text-dark shadow-sm h-100">
          <div class="card-body d-flex align-items-center">
            <i :class="link.icon" class="fa-2x me-3"></i>
            <div>
              <h6 class="fw-bold mb-1">{{ link.title }}</h6>
              <small class="text-muted">{{ link.desc }}</small>
            </div>
          </div>
        </RouterLink>
      </div>
    </div>

    <!-- 前往首頁 -->
    <h4 class="mb-3">前往首頁</h4>
    <div class="row g-3">
      <div class="col-md-6">
        <RouterLink to="/" class="card text-decoration-none text-dark shadow-sm h-100">
          <div class="card-body d-flex align-items-center">
            <i class="fa fa-users fa-2x me-3 text-secondary"></i>
            <div>
              <h6 class="fw-bold mb-1">用戶首頁</h6>
              <small class="text-muted">切換至一般用戶首頁</small>
            </div>
          </div>
        </RouterLink>
      </div>
      <div class="col-md-6">
        <RouterLink to="/merchant/posHome" class="card text-decoration-none text-dark shadow-sm h-100">
          <div class="card-body d-flex align-items-center">
            <i class="fa fa-store fa-2x me-3 text-primary"></i>
            <div>
              <h6 class="fw-bold mb-1">店家首頁</h6>
              <small class="text-muted">切換至商家 POS 首頁</small>
            </div>
          </div>
        </RouterLink>
      </div>
    </div>
  </main>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import api from '@/plugins/axios'

// 使用者資訊
const me = ref(null)

// 統計數字
const cards = ref([
  { title: '使用者數', value: 0, icon: 'fa fa-user text-primary' },
  { title: '員工數', value: 0, icon: 'fa fa-user-tie text-success' },
  { title: '角色數', value: 0, icon: 'fa fa-id-card text-warning' },
  { title: '權限數', value: 0, icon: 'fa fa-key text-danger' },
])

// 快速入口
const quickLinks = [
  { title: '權限綁定', desc: '管理角色與權限對應', to: '/admin/rbac', icon: 'fa fa-user-shield text-primary' },
  { title: '權限管理', desc: '新增、編輯與刪除權限', to: '/admin/permissions', icon: 'fa fa-key text-danger' },
  { title: '店家設定', desc: '修改商店資訊', to: '/admin/store', icon: 'fa fa-store text-secondary' },
  { title: '角色管理', desc: '建立與維護角色資訊', to: '/admin/roles', icon: 'fa fa-id-badge text-warning' },
  { title: '使用者管理', desc: '檢視與管理帳號', to: '/admin/users', icon: 'fa fa-user-lock text-success' },
  { title: '員工管理 (店家頁面)', desc: '新增 / 停用員工帳號', to: '/merchant/employees', icon: 'fa fa-user-tie text-info' },
]

// 載入當前登入者
onMounted(async () => {
  try {
    const res = await api.get('/users/me')
    me.value = res.data
  } catch (err) {
    console.error('取得登入者資訊失敗', err)
  }
})

onMounted(async () => {
  try {
    const resUsers = await api.get('/users', { params: { page: 0, size: 1 } })
    const totalUsers = resUsers.data.totalElements

    const resStaff = await api.get('/staff', { params: { page: 0, size: 1 } })
    const staffCount = resStaff.data.totalElements

    const resRoles = await api.get('/admin/roles/active')
    const roleCount = resRoles.data.length

    const resPerms = await api.get('/admin/permissions', { params: { page: 0, size: 1 } })
    const permissionCount = resPerms.data.totalElements

    cards.value = [
      { title: '使用者數', value: totalUsers, icon: 'fa fa-user text-primary' },
      { title: '員工數', value: staffCount, icon: 'fa fa-user-tie text-success' },
      { title: '角色數', value: roleCount, icon: 'fa fa-id-card text-warning' },
      { title: '權限數', value: permissionCount, icon: 'fa fa-key text-danger' },
    ]
  } catch (err) {
    console.error('讀取儀表板資料失敗', err)
  }
})
</script>
