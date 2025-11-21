<template>
  <div>
    <!-- 新增群組 -->
    <div class="card mb-3">
      <div class="card-body">
        <h5 class="card-title">新增群組</h5>
        <form @submit.prevent="createGroup">
          <div class="row g-3">
            <div class="col-md-4">
              <input
                v-model="newGroup.categoryName"
                pattern="[A-Z]+"
                class="form-control"
                placeholder="群組名稱"
              />
            </div>
            <div class="col-md-6">
              <input
                v-model="newGroup.description"
                class="form-control"
                placeholder="群組描述"
              />
            </div>
            <div class="col-auto">
              <button
                class="btn btn-primary"
                style="width: 180px"
                :disabled="saving"
              >
                新增
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>

    <!-- 群組清單 -->
    <div class="card">
      <div class="card-body">
        <h5 class="card-title">群組清單</h5>
        <div v-if="loading">載入中...</div>
        <table v-else class="table table-bordered align-middle">
          <thead>
            <tr>
              <th>ID</th>
              <th>群組名稱</th>
              <th>描述</th>
              <th class="text-center">操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="g in groups" :key="g.id">
              <td>{{ g.id }}</td>
              <td>{{ g.categoryName }}</td>
              <td>{{ g.description || "—" }}</td>
              <td>
                <div class="d-flex justify-content-center gap-2">
                  <button
                    class="btn btn-sm btn-outline-primary d-flex align-items-center"
                    @click.stop="openEditGroup(g)"
                  >
                    <i class="fa fa-edit me-1"></i> 編輯
                  </button>
                  <button
                    class="btn btn-sm btn-outline-danger d-flex align-items-center"
                    :disabled="g.isAvailable"
                    @click.stop="confirmDelete(g)"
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
    <EditGroupModal
      ref="editGroupModalRef"
      v-model="editingGroup"
      @save="handleGroupSave"
    />
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import api from "@/plugins/axios";
import EditGroupModal from "./EditGroupModal.vue";

const groups = ref([]);
const newGroup = ref({ categoryName: "", description: "" });
const editingGroup = ref(null);
const editGroupModalRef = ref(null);
const loading = ref(true);
const saving = ref(false);

// 載入群組
async function fetchGroups() {
  loading.value = true;
  try {
    const res = await api.get("/admin/permission-groups");
    groups.value = res.data;
  } catch (err) {
    Swal.fire("錯誤", "無法載入群組清單", "error");
  } finally {
    loading.value = false;
  }
}

// 新增群組
async function createGroup() {
  saving.value = true;
  try {
    await api.post("/admin/permission-groups", newGroup.value);
    Swal.fire("成功", "新增群組成功！", "success");
    await fetchGroups();
    newGroup.value = { categoryName: "", description: "" };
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
  } finally {
    saving.value = false;
  }
}

// 編輯群組 → 模擬開啟 Modal
function openEditGroup(g) {
  editingGroup.value = { ...g };
  editGroupModalRef.value.show();
}

async function handleGroupSave(updated) {
  try {
    await api.put(`/admin/permission-groups/${updated.id}`, updated);
    Swal.fire("成功", "群組已更新！", "success");
    fetchGroups();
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

// 刪除群組 → 模擬確認框
async function confirmDelete(g) {
  const result = await Swal.fire({
    title: `確定要刪除「${g.categoryName}」嗎？`,
    text: g.description || "刪除後將無法復原",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#d33",
    cancelButtonColor: "#6c757d",
    confirmButtonText: "刪除",
    cancelButtonText: "取消",
  });

  if (result.isConfirmed) {
    await deleteGroup(g.id);
  }
}

// 刪除群組 API
async function deleteGroup(id) {
  try {
    await api.delete(`/admin/permission-groups/${id}`);
    groups.value = groups.value.filter((x) => x.id !== id);
    Swal.fire("成功", "群組已刪除", "success");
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

onMounted(fetchGroups);
</script>
