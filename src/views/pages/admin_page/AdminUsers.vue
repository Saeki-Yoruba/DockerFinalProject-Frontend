<template>
  <main class="flex-grow-1 bg-light">
    <div class="container">
      <h2 class="mb-4"><i class="fa fa-users me-2"></i> 使用者管理</h2>

      <div v-if="loading" class="text-muted">載入中...</div>
      <div v-else>
        <!-- 使用者清單 -->
        <table class="table table-hover align-middle">
          <thead class="table-dark">
            <tr>
              <th>ID</th>
              <th>頭像</th>
              <th>Email</th>
              <th>暱稱</th>
              <th>手機</th>
              <th>角色</th>
              <th>狀態</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="user in users" :key="user.id">
              <td>{{ user.id }}</td>
              <td>
                <img
                  :src="user.avatar || '/images/default.png'"
                  alt="avatar"
                  class="rounded-circle"
                  width="40"
                  height="40"
                />
              </td>
              <td>{{ user.email }}</td>
              <td>{{ user.nickname || "-" }}</td>
              <td>{{ user.phoneNumber }}</td>
              <td
                class="text-primary"
                style="cursor: pointer"
                @click="openRoleModal(user)"
              >
                <span
                  v-for="role in user.roles"
                  :key="role"
                  class="badge bg-secondary me-1"
                >
                  {{ role }}
                </span>
              </td>
              <td>
                <span
                  class="badge"
                  :class="user.active ? 'bg-success' : 'bg-danger'"
                >
                  {{ user.active ? "啟用中" : "停用" }}
                </span>
              </td>
              <td>
                <button
                  class="btn btn-sm"
                  :class="
                    user.active ? 'btn-outline-warning' : 'btn-outline-success'
                  "
                  @click="confirmToggle(user)"
                >
                  {{ user.active ? "停用" : "啟用" }}
                </button>
              </td>
            </tr>
          </tbody>
        </table>

        <!-- 分頁控制 -->
        <nav>
          <ul class="pagination justify-content-center">
            <!-- 上一頁 -->
            <li class="page-item" :class="{ disabled: page.number === 0 }">
              <button class="page-link" @click="loadPage(page.number - 1)">
                上一頁
              </button>
            </li>

            <!-- 第一頁 -->
            <li class="page-item" :class="{ active: page.number === 0 }">
              <button class="page-link" @click="loadPage(0)">1</button>
            </li>

            <!-- 省略號 (前) -->
            <li v-if="page.number > 2" class="page-item disabled">
              <span class="page-link">...</span>
            </li>

            <!-- 中間頁碼 (當前頁的前後各兩頁) -->
            <li
              v-for="n in middlePages"
              :key="n"
              class="page-item"
              :class="{ active: n === page.number }"
            >
              <button class="page-link" @click="loadPage(n)">
                {{ n + 1 }}
              </button>
            </li>

            <!-- 省略號 (後) -->
            <li
              v-if="page.number < page.totalPages - 3"
              class="page-item disabled"
            >
              <span class="page-link">...</span>
            </li>

            <!-- 最後一頁 -->
            <li
              v-if="page.totalPages > 1"
              class="page-item"
              :class="{ active: page.number === page.totalPages - 1 }"
            >
              <button class="page-link" @click="loadPage(page.totalPages - 1)">
                {{ page.totalPages }}
              </button>
            </li>

            <!-- 下一頁 -->
            <li class="page-item" :class="{ disabled: page.last }">
              <button class="page-link" @click="loadPage(page.number + 1)">
                下一頁
              </button>
            </li>
          </ul>
        </nav>
      </div>
    </div>

    <!-- Modal -->
    <UserRoleModal
      v-if="showRoleModal"
      :user="selectedUser"
      @close="showRoleModal = false"
      @updated="loadPage(page.number)"
    />
  </main>
</template>

<script setup>
import { ref, onMounted, computed } from "vue";
import api from "@/plugins/axios";
import UserRoleModal from "@/components/admin/UserRoleModal.vue";

const users = ref([]);
const page = ref({
  number: 0,
  size: 10,
  totalPages: 1,
  last: true,
});
const loading = ref(true);

const showRoleModal = ref(false);
const selectedUser = ref(null);

function openRoleModal(user) {
  selectedUser.value = user;
  showRoleModal.value = true;
}

// 載入指定頁面
async function loadPage(pageNum = 0) {
  loading.value = true;
  try {
    const res = await api.get("/users", {
      params: { page: pageNum, size: page.value.size, sort: "ASC" },
    });
    users.value = res.data.content;
    page.value = {
      number: res.data.number,
      size: res.data.size,
      totalPages: res.data.totalPages,
      last: res.data.last,
    };
  } finally {
    loading.value = false;
  }
}

// 動態產生中間頁碼 (當前頁的前後各 2 頁)
const middlePages = computed(() => {
  if (page.value.totalPages <= 2) return [];

  const pages = [];
  const start = Math.max(1, page.value.number - 2);
  const end = Math.min(page.value.totalPages - 2, page.value.number + 2);

  for (let i = start; i <= end; i++) {
    pages.push(i);
  }
  return pages;
});

// 停/啟用操作
async function confirmToggle(user) {
  const action = user.active ? "停用" : "啟用";
  const result = await Swal.fire({
    title: `確認要${action}該帳號？`,
    text: `${user.email}`,
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: `是的，${action}`,
    cancelButtonText: "取消",
  });

  if (result.isConfirmed) {
    try {
      await api.patch(`/users/${user.id}`, { available: !user.active });
      user.active = !user.active;
      Swal.fire("成功", `帳號已${action}`, "success");
    } catch (err) {
      if (err.response && err.response.data) {
        const errData = err.response.data;
        Swal.fire({
          icon: "error",
          title: `${errData.error} (${errData.status})`,
          text: errData.message || "發生未知錯誤",
        });
      } else {
        Swal.fire("錯誤", "無法連線到伺服器", "error");
      }
    }
  }
}

onMounted(() => {
  loadPage(0);
});
</script>

<style scoped>
.table td,
.table th {
  vertical-align: middle;
}
</style>
