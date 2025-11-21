<template>
  <main class="flex-grow-1 bg-light">
    <header class="d-flex justify-content-between align-items-center mb-4">
      <!-- 這裡放標題或按鈕 -->
    </header>

    <div class="container">
      <!-- 角色清單 -->
      <h2 class="section-title">
        <i class="fa fa-user-shield me-2"></i> 角色清單
      </h2>

      <div v-if="loadingRoles" class="text-muted">載入角色中...</div>
      <div v-else>
        <table class="table table-hover align-middle role-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>代碼</th>
              <th>名稱</th>
              <th>分類</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="role in roles"
              :key="role.id"
              :class="{
                'active-row animate__animated animate__fadeIn':
                  selectedRole?.id === role.id,
              }"
              @click="selectRole(role)"
            >
              <td>{{ role.id }}</td>
              <td>
                <span class="badge bg-secondary">{{ role.code }}</span>
                <i
                  class="fa fa-check-circle text-success ms-2"
                  :class="{ invisible: selectedRole?.id !== role.id }"
                ></i>
              </td>
              <td>{{ role.name }}</td>
              <td>{{ role.category }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- 權限清單 -->
    <div class="container py-4">
      <h2 class="section-title"><i class="fa fa-key me-2"></i> 權限清單</h2>

      <div
        v-if="selectedRole"
        class="alert alert-info d-flex align-items-center"
      >
        <i class="fa fa-user-tag me-2"></i>
        <span
          >目前編輯角色：<strong>{{ selectedRole.name }}</strong> ({{
            selectedRole.code
          }})</span
        >
      </div>

      <div v-if="loadingPerms" class="text-muted">載入權限中...</div>
      <div v-else-if="!selectedRole">
        <p class="text-muted">請先選擇角色</p>
      </div>
      <div v-else>
        <div
          v-for="group in permissionGroups.filter(
            (g) => g.permissions?.length > 0
          )"
          :key="group.id"
          class="permission-card mb-3"
        >
          <h5
            class="fw-bold d-flex align-items-center"
            @click="toggleGroup(group.id)"
            style="cursor: pointer"
          >
            <i
              :class="
                isGroupOpen(group.id)
                  ? 'fa fa-folder-open me-2'
                  : 'fa fa-folder me-2'
              "
            ></i>
            {{ group.categoryName }}
            <small class="text-muted ms-2">({{ group.description }})</small>
            <i
              class="fa ms-auto"
              :class="
                isGroupOpen(group.id) ? 'fa-chevron-up' : 'fa-chevron-down'
              "
            ></i>
          </h5>

          <!-- 權限明細 -->
          <div v-show="isGroupOpen(group.id)" class="row mt-2">
            <div
              class="col-md-6 col-lg-4"
              v-for="perm in group.permissions"
              :key="perm.code"
            >
              <div class="form-check">
                <input
                  type="checkbox"
                  class="form-check-input"
                  :id="perm.code"
                  :value="perm.code"
                  v-model="selectedPermissions"
                  :disabled="!perm.isAvailable"
                />
                <label
                  class="form-check-label"
                  :for="perm.code"
                  :class="{ 'text-muted': !perm.isAvailable }"
                >
                  <!-- 第一行：Badge + Code + URL -->
                  <div class="d-flex align-items-center gap-2">
                    <span :class="methodBadgeClass(perm.httpMethod)">
                      {{ perm.httpMethod }}
                    </span>
                    <span class="fw-bold">{{ perm.code }}</span>
                  </div>
                  <div class="small perm-url ms-5">{{ perm.url }}</div>

                  <!-- 第二行：描述 -->
                  <div class="perm-desc ms-5">
                    {{ perm.description }}
                  </div>
                </label>
              </div>
            </div>
          </div>
        </div>

        <!-- 儲存按鈕 -->
        <div class="mt-3 text-end">
          <button class="btn btn-save" @click="save">
            <i class="fa fa-save me-2"></i> 儲存 ({{
              selectedPermissions.length
            }}
            項)
          </button>
        </div>
      </div>
    </div>
  </main>
</template>

<script setup>
import { ref, onMounted } from "vue";
import api from "@/plugins/axios";

// 狀態
const roles = ref([]); // 角色清單
const permissionGroups = ref([]); // 權限群組
const selectedRole = ref(null); // 選中的角色
const selectedPermissions = ref([]); // 選中角色的權限代碼

const loading = ref(true); // 統一 loading 狀態
const openGroups = ref(new Set()); // 控制展開/收合的群組

// 工具方法：群組開關
const isGroupOpen = (id) => openGroups.value.has(id);
const toggleGroup = (id) => {
  if (openGroups.value.has(id)) {
    openGroups.value.delete(id);
  } else {
    openGroups.value.add(id);
  }
};

function methodBadgeClass(method) {
  switch (method) {
    case "GET":
      return "badge bg-primary"; // 藍
    case "POST":
      return "badge bg-success"; // 綠
    case "PUT":
      return "badge bg-warning text-dark"; // 橘
    case "DELETE":
      return "badge bg-danger"; // 紅
    case "PATCH":
      return "badge bg-info text-dark"; // 淺藍
    default:
      return "badge bg-secondary"; // 其他
  }
}

// 初始化：同時抓角色 & 權限群組
async function loadAll() {
  loading.value = true;
  try {
    const [rolesRes, permsRes] = await Promise.all([
      api.get("/admin/roles/active"),
      api.get("/admin/permission-groups"),
    ]);

    roles.value = rolesRes.data;
    permissionGroups.value = permsRes.data;
    openGroups.value = new Set(); // 預設全部收合
  } catch (err) {
    console.error("初始化失敗", err);
    Swal.fire("錯誤", "載入資料失敗，請稍後再試", "error");
  } finally {
    loading.value = false;
  }
}

// 選擇角色 → 抓該角色的權限
async function selectRole(role) {
  selectedRole.value = role;
  selectedPermissions.value = [];
  try {
    const res = await api.get(`/admin/rbac/roles/${role.id}/permissions`);
    selectedPermissions.value = res.data.map((p) => p.code);
  } catch (err) {
    if (err.response && err.response.data) {
      const errData = err.response.data;
      Swal.fire({
        icon: "error",
        title: `${errData.error} (${errData.status})`,
        text: errData.message || "載入權限失敗",
      });
    } else {
      Swal.fire("錯誤", "無法連線到伺服器", "error");
    }
  }
}

// 儲存綁定
async function save() {
  if (!selectedRole.value) {
    Swal.fire("提示", "請先選擇角色", "warning");
    return;
  }
  try {
    await api.put("/admin/rbac/permissions", {
      roleCode: selectedRole.value.code,
      permissions: selectedPermissions.value,
    });
    Swal.fire("成功", "權限更新成功！", "success");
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

// 頁面掛載 → 一次載入全部資料
onMounted(loadAll);
</script>

<style scoped>
/* 標題樣式 */
.section-title {
  border-bottom: 2px solid #ddd;
  padding-bottom: 6px;
  margin-bottom: 20px;
  color: #2c3e50;
}

/* 角色表格 */
.role-table th {
  background: #2c3e50;
  color: #fff;
}

.role-table tr {
  transition: all 0.2s ease;
  cursor: pointer;
}

.role-table tr:hover {
  background-color: #f8f9fa;
}

.role-table .active-row {
  background-color: #e3f2fd !important;
}

/* 權限卡片 */
.permission-card {
  background: #fff;
  border-radius: 8px;
  padding: 12px 16px;
  margin-bottom: 12px;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.05);
  transition: all 0.2s ease;
}

.permission-card:hover {
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.1);
}

.perm-url {
  font-family: monospace;
  font-size: 0.8rem;
  color: #106ec0;
}

.perm-desc {
  font-size: 0.9rem;
  color: #495057;
  font-style: italic;
}

/* 儲存按鈕 */
.btn-save {
  background: linear-gradient(45deg, #007bff, #0056b3);
  border: none;
  color: white;
  font-weight: bold;
  transition: all 0.3s ease;
}

.btn-save:hover {
  background: linear-gradient(45deg, #0056b3, #003f88);
  transform: translateY(-1px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
}
</style>
