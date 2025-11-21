<template>
  <div>
    <!-- 新增權限 (子元件) -->
    <PermissionForm
      :categories="permissionGroups"
      :saving="saving"
      @submit="createPermission"
    />

    <!-- 權限清單 -->
    <div class="card">
      <div class="card-body">
        <h5 class="card-title">權限清單</h5>
        <div v-if="loading">載入中...</div>
        <table v-else class="table table-hover align-middle">
          <thead class="table-light">
            <tr>
              <th class="text-start">ID</th>
              <th class="text-start">代碼</th>
              <th class="text-center">方法</th>
              <th class="text-start">URL</th>
              <th class="text-center">分類</th>
              <th class="text-center">狀態</th>
              <th class="text-center">操作</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="p in permissions"
              :key="p.id"
              :title="p.description"
              data-bs-toggle="tooltip"
              data-bs-placement="top"
            >
              <td class="text-start">{{ p.id }}</td>
              <td class="fw-bold text-primary text-start">{{ p.code }}</td>
              <td class="text-center">
                <span
                  class="badge"
                  :class="{
                    'bg-success': p.httpMethod === 'GET',
                    'bg-primary': p.httpMethod === 'POST',
                    'bg-warning text-dark': p.httpMethod === 'PUT',
                    'bg-danger': p.httpMethod === 'DELETE',
                    'bg-info text-dark': p.httpMethod === 'PATCH',
                  }"
                >
                  {{ p.httpMethod }}
                </span>
              </td>
              <td class="text-start">
                <code class="text-danger">{{ p.url }}</code>
              </td>
              <td class="text-center">
                <span class="badge bg-secondary">{{ p.categoryName }}</span>
              </td>
              <td class="text-center">
                <span
                  :class="
                    p.isAvailable ? 'badge bg-success' : 'badge bg-secondary'
                  "
                >
                  {{ p.isAvailable ? '啟用' : '停用' }}
                </span>
              </td>
              <td class="text-center">
                <div class="d-flex justify-content-center gap-2">
                  <button
                    class="btn btn-sm btn-outline-primary d-flex align-items-center"
                    @click.stop="openEditModal(p)"
                  >
                    <i class="fa fa-edit me-1"></i> 編輯
                  </button>
                  <button
                    class="btn btn-sm d-flex align-items-center"
                    :class="
                      p.isAvailable
                        ? 'btn-outline-warning'
                        : 'btn-outline-success'
                    "
                    @click.stop="confirmToggle(p)"
                  >
                    <i
                      :class="
                        p.isAvailable ? 'fa fa-ban me-1' : 'fa fa-check me-1'
                      "
                    ></i>
                    {{ p.isAvailable ? '停用' : '啟用' }}
                  </button>
                  <button
                    class="btn btn-sm btn-outline-danger d-flex align-items-center"
                    :disabled="p.isAvailable"
                    @click.stop="confirmDelete(p)"
                  >
                    <i class="fa fa-trash me-1"></i> 刪除
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- 分頁元件 -->
    <nav v-if="totalPages > 1" class="mt-3">
      <ul class="pagination justify-content-center">
        <li class="page-item" :class="{ disabled: page === 0 }">
          <button class="page-link" @click="changePage(page - 1)">
            上一頁
          </button>
        </li>
        <li
          v-for="p in totalPages"
          :key="p"
          class="page-item"
          :class="{ active: p - 1 === page }"
        >
          <button class="page-link" @click="changePage(p - 1)">
            {{ p }}
          </button>
        </li>
        <li class="page-item" :class="{ disabled: page === totalPages - 1 }">
          <button class="page-link" @click="changePage(page + 1)">
            下一頁
          </button>
        </li>
      </ul>
    </nav>

    <!-- 編輯權限 Modal -->
    <EditPermissionModal
      ref="editModalRef"
      v-model="editing"
      :categories="permissionGroups"
      @save="handleEditSave"
    />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import api from '@/plugins/axios'
import PermissionForm from './PermissionForm.vue'
import EditPermissionModal from './EditPermissionModal.vue'

const permissionGroups = ref([])
const permissions = ref([])

const loading = ref(true)
const saving = ref(false)

// 分頁狀態
const page = ref(0)
const size = ref(10)
const totalPages = ref(0)
const totalElements = ref(0)

// 編輯中的資料
const editing = ref(null)
const editModalRef = ref(null)

// 載入權限清單 (分頁)
async function fetchPermissions() {
  loading.value = true
  try {
    const res = await api.get('/admin/permissions', {
      params: { page: page.value, size: size.value, sort: 'id,asc' },
    })
    permissions.value = res.data.content
    totalPages.value = res.data.totalPages
    totalElements.value = res.data.totalElements
  } catch (err) {
    if (err.response && err.response.data) {
      const errData = err.response.data
      Swal.fire({
        icon: 'error',
        title: `${errData.error} (${errData.status})`,
        text: errData.message || '發生未知錯誤',
      })
    } else {
      Swal.fire('錯誤', '無法連線到伺服器', 'error')
    }
  } finally {
    loading.value = false
  }
}

function changePage(newPage) {
  if (newPage < 0 || newPage >= totalPages.value) return
  page.value = newPage
  fetchPermissions()
}

// 載入分類
async function fetchPermissionGroups() {
  try {
    const res = await api.get('/admin/permission-groups')
    permissionGroups.value = res.data
  } catch (err) {
    console.error('取得分類失敗', err)
  }
}

// 建立權限 (給子元件用)
async function createPermission(payload) {
  saving.value = true
  try {
    await api.post('/admin/permissions', payload)
    Swal.fire('成功', '新增權限成功！', 'success')
    fetchPermissions()
  } catch (err) {
    if (err.response && err.response.data) {
      const errData = err.response.data
      Swal.fire({
        icon: 'error',
        title: `${errData.error} (${errData.status})`,
        text: errData.message || '新增權限失敗',
      })
    } else {
      Swal.fire('錯誤', '無法連線到伺服器', 'error')
    }
  } finally {
    saving.value = false
  }
}

async function toggleStatus(p) {
  try {
    const res = await api.patch(`/admin/permissions/${p.id}`, {
      available: !p.isAvailable,
    })
    p.isAvailable = res.data.isAvailable
    Swal.fire('成功', '狀態已更新', 'success')
  } catch (err) {
    if (err.response && err.response.data) {
      const errData = err.response.data
      Swal.fire({
        icon: 'error',
        title: `${errData.error} (${errData.status})`,
        text: errData.message || '發生未知錯誤',
      })
    } else {
      Swal.fire('錯誤', '無法連線到伺服器', 'error')
    }
  }
}

async function confirmToggle(p) {
  const action = p.isAvailable ? '停用' : '啟用'
  const result = await Swal.fire({
    title: `確定要${action} ${p.code} 嗎？`,
    text: p.description,
    icon: 'question',
    showCancelButton: true,
    confirmButtonText: `是的，${action}`,
    cancelButtonText: '取消',
  })
  if (result.isConfirmed) {
    await toggleStatus(p)
  }
}

async function confirmDelete(p) {
  const result = await Swal.fire({
    title: `確定要刪除 ${p.code} 嗎？`,
    text: p.description,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#d33',
    cancelButtonColor: '#6c757d',
    confirmButtonText: '刪除',
    cancelButtonText: '取消',
  })
  if (result.isConfirmed) {
    await deletePermission(p.id)
  }
}

async function deletePermission(id) {
  try {
    await api.delete(`/admin/permissions/${id}`)
    permissions.value = permissions.value.filter((x) => x.id !== id)
    Swal.fire('成功', '已刪除權限', 'success')
    fetchPermissions()
  } catch (err) {
    if (err.response && err.response.data) {
      const errData = err.response.data
      Swal.fire({
        icon: 'error',
        title: `${errData.error} (${errData.status})`,
        text: errData.message || '發生未知錯誤',
      })
    } else {
      Swal.fire('錯誤', '無法連線到伺服器', 'error')
    }
  }
}

function openEditModal(p) {
  editing.value = { ...p } // 傳入要編輯的 permission
  editModalRef.value.show() // 呼叫子元件的 show()
}

// 儲存修改
async function handleEditSave({ id, payload }) {
  try {
    await api.put(`/admin/permissions/${id}`, payload)
    Swal.fire('成功', '權限已更新！', 'success')
    fetchPermissions()
  } catch (err) {
    if (err.response && err.response.data) {
      const errData = err.response.data
      Swal.fire({
        icon: 'error',
        title: `${errData.error} (${errData.status})`,
        text: errData.message || '發生未知錯誤',
      })
    } else {
      Swal.fire('錯誤', '無法連線到伺服器', 'error')
    }
  }
}

onMounted(() => {
  fetchPermissions()
  fetchPermissionGroups()
})
</script>
