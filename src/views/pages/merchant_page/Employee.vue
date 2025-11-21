<template>
  <div class="merchant-dark p-3">
    <!-- Header -->
    <header class="d-flex align-items-center justify-content-between mb-3 topbar flex-wrap gap-2">
      <h2 class="h5 mb-0">員工管理</h2>
      <div class="d-flex gap-2">
        <input v-model.trim="keyword" type="search"
          class="form-control form-control-sm bg-dark text-light border-secondary" placeholder="搜尋 姓名/Email/電話"
          style="width: 240px" />
        <select v-model="roleFilter" class="form-select form-select-sm bg-dark text-light border-secondary"
          style="width: 140px">
          <option value="">全部角色</option>
          <option v-for="r in roles" :key="r.value" :value="r.value">
            {{ r.label }}
          </option>
        </select>
        <button class="btn btn-success btn-sm" @click="openCreate">
          <i class="fa fa-plus me-1"></i> 新增員工
        </button>
      </div>
    </header>

    <!-- Table -->
    <div v-if="loading" class="text-center py-5">載入中…</div>

    <div v-else class="table-responsive">
      <table class="table table-dark align-middle product-table">
        <thead>
          <tr>
            <th style="width: 100px">頭像</th>
            <th style="width: 300px">姓名</th>
            <th>Email / 電話</th>
            <th style="width: 200px">角色</th>
            <th style="width: 100px">狀態</th>
            <th style="width: 120px">生日</th>
            <th style="width: 400px" class="text-center">操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="e in pagedEmployees" :key="e.id" class="position-relative">
            <td>
              <img :src="e.avatar || '/images/default.png'" alt="" class="rounded"
                style="width: 56px; height: 56px; object-fit: cover" />
            </td>
            <td class="fw-semibold">{{ e.nickname || "無名氏" }}</td>
            <td class="small">
              <div>{{ e.email || "—" }}</div>
              <div>{{ e.phoneNumber || "—" }}</div>
            </td>

            <!-- 角色標籤 -->
            <td>
              <span v-for="r in e.roles" :key="r" class="badge bg-secondary me-1">
                {{ r.replace("ROLE_", "") }}
              </span>
            </td>

            <td>
              <span class="badge" :class="e.active ? 'bg-success' : 'bg-secondary'">
                {{ e.active ? "啟用" : "停用" }}
              </span>
            </td>
            <td>{{ e.birthdate || "—" }}</td>
            <td class="text-center">
              <div v-if="e.roles.includes('ROLE_OWNER')" class="text-warning small" style="font-style: italic;">
                店長帳號不能修改，請聯絡系統客服
              </div>
              <template v-else>
                <div class="btn-group btn-group-sm me-2">
                  <button class="btn btn-outline-info" @click="openEdit(e)">
                    編輯
                  </button>
                </div>
                <div class="btn-group btn-group-sm me-2">
                  <button class="btn btn-outline-warning" @click="openResetPwd(e)">
                    重設密碼
                  </button>
                </div>
                <div class="btn-group btn-group-sm">
                  <button class="btn btn-outline-danger" @click="deactivateStaff(e)">
                    離職
                  </button>
                </div>
              </template>
            </td>
          </tr>
        </tbody>
      </table>

      <!-- 分頁條 -->
      <nav v-if="totalPages > 1" class="mt-3">
        <ul class="pagination pagination-sm justify-content-center custom-pagination">
          <!-- 上一頁 -->
          <li class="page-item" :class="{ disabled: page === 0 }">
            <button class="page-link" @click="goPage(page - 1)" :disabled="page === 0">
              上一頁
            </button>
          </li>

          <!-- 頁碼 -->
          <li v-for="n in totalPages" :key="n" class="page-item" :class="{ active: page === n - 1 }">
            <button class="page-link" @click="goPage(n - 1)">
              {{ n }}
            </button>
          </li>

          <!-- 下一頁 -->
          <li class="page-item" :class="{ disabled: page === totalPages - 1 }">
            <button class="page-link" @click="goPage(page + 1)" :disabled="page === totalPages - 1">
              下一頁
            </button>
          </li>
        </ul>
      </nav>
    </div>

    <!-- Modals -->
    <EmployeeCreateModal v-if="modalOpen && modalMode === 'create'" :initial="editing" @close="modalOpen = false"
      @submit="onSubmit" />
    <EmployeeEditModal v-if="modalOpen && modalMode === 'edit'" :initial="editing" @close="modalOpen = false"
      @submit="onSubmit" />
    <EmployeeResetPwdModal v-if="modalOpen && modalMode === 'resetPwd'" :initial="editing" @close="modalOpen = false"
      @submit="onSubmit" />
  </div>
</template>

<script setup>
import { watch, computed, ref, onMounted } from "vue";
import { DarkSwal } from "@/plugins/swal";
import api from "@/plugins/axios";
import EmployeeCreateModal from "@/components/employee/EmployeeCreateModal.vue";
import EmployeeEditModal from "@/components/employee/EmployeeEditModal.vue";
import EmployeeResetPwdModal from "@/components/employee/EmployeeResetPwdModal.vue";

/* ---------- 後端資料 ---------- */
const employees = ref([]);
const loading = ref(false);

// 分頁
const page = ref(0);
const size = ref(10);

/* ---------- 篩選條件 ---------- */
const keyword = ref("");
const roleFilter = ref("");

/* ---------- 角色清單 ---------- */
const roles = ref([]);

async function fetchRoles() {
  try {
    const res = await api.get("/admin/roles/active/store");
    roles.value = res.data.map((r) => ({
      value: r.code,
      label: r.name,
    }));
  } catch (err) {
    console.error("載入角色清單失敗", err);
  }
}

/* ---------- 分頁跳轉 ---------- */
function goPage(newPage) {
  if (newPage >= 0 && newPage < totalPages.value) {
    page.value = newPage;
  }
}

/* ---------- API 串接 ---------- */
async function fetchEmployees() {
  loading.value = true;
  try {
    const res = await api.get("/staff");
    employees.value = res.data.content;
  } catch (err) {
    console.error("載入員工失敗", err);
  } finally {
    loading.value = false;
  }
}

/* ---------- 查詢篩選 ---------- */
const filtered = computed(() => {
  const k = keyword.value.trim().toLowerCase();
  return employees.value.filter(
    (e) =>
      (!roleFilter.value || e.roles.includes(roleFilter.value)) &&
      (!k ||
        e.nickname?.toLowerCase().includes(k) ||
        e.email?.toLowerCase().includes(k) ||
        e.phoneNumber?.toLowerCase().includes(k))
  );
});

// 分頁後的員工
const pagedEmployees = computed(() => {
  const start = page.value * size.value;
  return filtered.value.slice(start, start + size.value);
});

// 總頁數
const totalPages = computed(() =>
  Math.max(1, Math.ceil(filtered.value.length / size.value))
);

/* ---------- reset page on filter ---------- */
watch([keyword, roleFilter], () => {
  page.value = 0;
});

/* ---------- Modal ---------- */
const modalOpen = ref(false);
const modalMode = ref("");
const editing = ref(null);

function openCreate() {
  modalMode.value = "create";
  editing.value = {};
  modalOpen.value = true;
}
function openEdit(emp) {
  modalMode.value = "edit";
  editing.value = { ...emp };
  modalOpen.value = true;
}
function openResetPwd(emp) {
  modalMode.value = "resetPwd";
  editing.value = { id: emp.id, email: emp.email };
  modalOpen.value = true;
}
function onSubmit(payload) {
  console.log("父層收到 submit:", payload);
  fetchEmployees();
  modalOpen.value = false;
}

/* ---------- Actions ---------- */
async function deactivateStaff(emp) {
  try {
    const confirm = await DarkSwal.fire({
      title: `確認讓 ${emp.nickname || emp.email} 離職？`,
      text: "離職後該員工將被移除 STORE 類角色。",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "確認",
      cancelButtonText: "取消",
    });

    if (!confirm.isConfirmed) return;

    await api.put(`/staff/${emp.id}/deactivate`);
    DarkSwal.fire("成功", "員工已離職", "success");
    fetchEmployees();
  } catch (err) {
    console.error("離職失敗", err);
    DarkSwal.fire(
      "錯誤",
      err.response?.data?.message || "離職手續失敗，請稍後再試",
      "error"
    );
  }
}

/* ---------- 初始化 ---------- */
onMounted(() => {
  fetchRoles();
  fetchEmployees();
});
</script>

<style scoped>
.product-table {
  border-collapse: separate;
  border-spacing: 0 8px;
}

.product-table thead th {
  background: #1f2937;
  border: none;
  font-weight: 600;
  color: #cbd5e1;
}

.product-table tbody tr {
  background: #111827;
  transition: background 0.2s;
}

.product-table tbody tr:hover {
  background: #1e293b;
}

.product-table td {
  border: none;
  vertical-align: middle;
}

/* 深色分頁條樣式 */
.custom-pagination .page-link {
  background-color: #1f2937;
  border: 1px solid #374151;
  color: #cbd5e1;
}

.custom-pagination .page-link:hover {
  background-color: #374151;
  color: #fff;
}

.custom-pagination .page-item.active .page-link {
  background-color: #133e99;
  border-color: #2563eb;
  color: #fff;
}

.custom-pagination .page-item.disabled .page-link {
  background-color: #111827;
  color: #6b7280;
  border-color: #374151;
}
</style>
