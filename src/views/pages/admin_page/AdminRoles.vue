<template>
  <div class="container my-4">
    <h2 class="mb-3"><i class="fa fa-id-badge me-2"></i>角色管理</h2>

    <!-- 新增角色 -->
    <div class="card mb-3">
      <div class="card-body">
        <h5 class="card-title">新增角色</h5>
        <form @submit.prevent="createRole">
          <div class="row g-3">
            <div class="col-md-4">
              <input
                v-model="newRole.code"
                class="form-control"
                pattern="^ROLE_[A-Z_]+$"
                placeholder="角色代碼 (ROLE_*)"
              />
            </div>
            <div class="col-md-4">
              <input
                v-model="newRole.name"
                class="form-control"
                placeholder="角色名稱"
              />
            </div>
            <div class="col-md-3">
              <select v-model="newRole.category" class="form-select">
                <option disabled value="">選擇分類</option>
                <option value="STORE">STORE</option>
                <option value="USER">USER</option>
              </select>
            </div>
            <div class="col-md-1">
              <button class="btn btn-primary w-100" :disabled="saving">
                新增
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>

    <!-- 角色清單 -->
    <div class="card">
      <div class="card-body">
        <h5 class="card-title">角色清單</h5>
        <div v-if="loading" class="text-muted">載入中...</div>
        <table v-else class="table table-bordered align-middle">
          <thead>
            <tr>
              <th>ID</th>
              <th>代碼</th>
              <th>名稱</th>
              <th>分類</th>
              <th>狀態</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="role in roles" :key="role.id">
              <td>{{ role.id }}</td>
              <td>{{ role.code }}</td>
              <td>{{ role.name }}</td>
              <td>{{ role.category }}</td>
              <td>
                <span
                  :class="
                    role.isAvailable ? 'badge bg-success' : 'badge bg-secondary'
                  "
                >
                  {{ role.isAvailable ? "啟用" : "停用" }}
                </span>
              </td>
              <td>
                <!-- 系統預設角色 (1~4) -->
                <template v-if="role.id <= 4">
                  <span class="badge bg-secondary">系統預設角色</span>
                </template>

                <!-- 其他角色 -->
                <template v-else>
                  <!-- 編輯 -->
                  <button
                    class="btn btn-sm btn-primary me-2"
                    @click="openEditModal(role)"
                  >
                    編輯
                  </button>

                  <!-- 停/啟用 -->
                  <button
                    class="btn btn-sm me-2"
                    :class="role.isAvailable ? 'btn-warning' : 'btn-success'"
                    @click="confirmToggle(role)"
                  >
                    {{ role.isAvailable ? "停用" : "啟用" }}
                  </button>

                  <!-- 刪除 -->
                  <button
                    class="btn btn-sm btn-danger"
                    :disabled="role.isAvailable"
                    @click="deleteRole(role.id)"
                  >
                    刪除
                  </button>
                </template>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- 編輯角色 Modal (子元件) -->
    <EditRoleModal ref="editModalRef" v-model="editRole" @save="updateRole" />
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import api from "@/plugins/axios";
import EditRoleModal from "@/components/admin/EditRoleModal.vue";

const roles = ref([]);
const newRole = ref({ code: "", name: "", category: "" });
const loading = ref(true);
const saving = ref(false);

const editRole = ref({});
const editModalRef = ref(null);

// 讀取角色清單
async function fetchRoles() {
  loading.value = true;
  try {
    const res = await api.get("/admin/roles/all");
    roles.value = res.data;
  } catch (err) {
    if (err.response && err.response.data) {
      const errData = err.response.data;
      Swal.fire({
        icon: "error",
        title: `${errData.error} (${errData.status})`,
        text: errData.message || "無法載入資料",
      });
    } else {
      Swal.fire("錯誤", "無法連線到伺服器", "error");
    }
  } finally {
    loading.value = false;
  }
}

// 開啟編輯 Modal
function openEditModal(role) {
  editRole.value = { ...role };
  editModalRef.value.show();
}

// 更新角色
async function updateRole(payload) {
  try {
    await api.put(`/admin/roles/${payload.id}`, {
      name: payload.name,
      category: payload.category,
    });
    Swal.fire("成功", "角色已更新", "success");
    await fetchRoles();
  } catch (err) {
    if (err.response && err.response.data) {
      const errData = err.response.data;
      Swal.fire({
        icon: "error",
        title: `${errData.error} (${errData.status})`,
        text: errData.message || "更新失敗",
      });
    } else {
      Swal.fire("錯誤", "無法連線到伺服器", "error");
    }
  }
}

// 新增角色
async function createRole() {
  saving.value = true;
  try {
    await api.post("/admin/roles", newRole.value);
    Swal.fire("成功", "新增角色成功！", "success");
    await fetchRoles();
    newRole.value = { code: "", name: "", category: "STORE" };
  } catch (err) {
    if (err.response && err.response.data) {
      const errData = err.response.data;
      Swal.fire({
        icon: "error",
        title: `${errData.error} (${errData.status})`,
        text: errData.message || "新增失敗",
      });
    } else {
      Swal.fire("錯誤", "無法連線到伺服器", "error");
    }
  } finally {
    saving.value = false;
  }
}

// 停用/啟用確認
function confirmToggle(role) {
  Swal.fire({
    title: "確認操作",
    text: `確定要 ${role.isAvailable ? "停用" : "啟用"} 角色「${role.name}」嗎？`,
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "確定",
    cancelButtonText: "取消",
  }).then((res) => {
    if (res.isConfirmed) toggleStatus(role);
  });
}

// 停用/啟用
async function toggleStatus(role) {
  try {
    const res = await api.patch(`/admin/roles/${role.id}`, {
      available: !role.isAvailable,
    });
    role.isAvailable = res.data.isAvailable;
    Swal.fire("成功", "狀態已更新", "success");
  } catch (err) {
    if (err.response && err.response.data) {
      const errData = err.response.data;
      Swal.fire({
        icon: "error",
        title: `${errData.error} (${errData.status})`,
        text: errData.message || "更新失敗",
      });
    } else {
      Swal.fire("錯誤", "無法連線到伺服器", "error");
    }
  }
}

// 刪除角色
async function deleteRole(id) {
  Swal.fire({
    title: "確認刪除",
    text: "刪除後將無法復原，確定要刪除這個角色嗎？",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#d33",
    cancelButtonColor: "#6c757d",
    confirmButtonText: "刪除",
    cancelButtonText: "取消",
  }).then(async (res) => {
    if (err.response && err.response.data) {
      const errData = err.response.data;
      Swal.fire({
        icon: "error",
        title: `${errData.error} (${errData.status})`,
        text: errData.message || "刪除失敗",
      });
    } else {
      Swal.fire("錯誤", "無法連線到伺服器", "error");
    }
  });
}

onMounted(fetchRoles);
</script>
