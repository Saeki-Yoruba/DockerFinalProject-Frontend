<template>
  <div class="modal-backdrop fade show"></div>
  <div class="modal fade show d-block" tabindex="-1">
    <div class="modal-dialog modal-lg">
      <div class="modal-content animate__animated" :class="animateClass">
        <div class="modal-header">
          <h5 class="modal-title">編輯員工</h5>
          <button type="button" class="btn-close" @click="close"></button>
        </div>

        <div class="modal-body">
          <!-- 暱稱 -->
          <label class="form-label fw-bold">姓名</label>
          <input v-model="form.nickname" class="form-control mb-3" placeholder="暱稱" />

          <!-- 頭像 -->
          <label class="form-label fw-bold">頭像</label>
          <ImageUploader v-model:preview="form.avatar" :height="500" @clear="form.avatar = ''" />

          <!-- 角色 -->
          <label class="form-label fw-bold mt-3">角色</label>
          <div class="d-flex flex-wrap gap-3">
            <div v-for="r in roles" :key="r.code" class="form-check">
              <input class="form-check-input" type="checkbox" :value="r.code" v-model="form.roles"
                :id="'role-' + r.code" />
              <label class="form-check-label" :for="'role-' + r.code">
                {{ r.name.replace("ROLE_", "") }}
              </label>
            </div>
          </div>
        </div>

        <div class="modal-footer">
          <button class="btn btn-secondary" @click="close">取消</button>
          <button class="btn btn-primary" @click="submit" :disabled="saving">
            <span v-if="saving" class="spinner-border spinner-border-sm me-1"></span>
            儲存
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { reactive, watch, ref, onMounted } from "vue";
import { LightSwal } from "@/plugins/swal";
import api from "@/plugins/axios";
import ImageUploader from "@/components/util/ImageUploader.vue";

const props = defineProps({ initial: Object });
const emit = defineEmits(["submit", "close"]);

const form = reactive({
  id: props.initial?.id,
  nickname: props.initial?.nickname || "",
  avatar: props.initial?.avatar || "",
  roles: props.initial?.roles ? [...props.initial.roles] : [],
});

watch(
  () => props.initial,
  (val) => {
    if (val) {
      form.id = val.id;
      form.nickname = val.nickname || "";
      form.avatar = val.avatar || "";
      form.roles = val.roles ? [...val.roles] : [];
    }
  },
  { immediate: true }
);

const animateClass = ref("animate__fadeInDown");
const saving = ref(false);
const roles = ref([]);

// 載入啟用角色（店家用）
async function fetchRoles() {
  try {
    const res = await api.get("/admin/roles/active/store");
    roles.value = res.data.filter(r => r.code !== "ROLE_OWNER");
  } catch (err) {
    console.error("載入角色失敗", err);
  }
}
onMounted(fetchRoles);

function close() {
  animateClass.value = "animate__fadeOutUp";
  setTimeout(() => emit("close"), 500);
}

async function submit() {
  saving.value = true;
  try {
    const payload = {
      nickname: form.nickname,
      avatar: form.avatar,
      roles: form.roles,
    };
    const res = await api.put(`/staff/${form.id}`, payload);
    LightSwal.fire("成功", "員工已更新", "success");
    emit("submit", res.data); // 通知父層刷新
    close();
  } catch (err) {
    console.error("更新失敗", err);
    LightSwal.fire("錯誤", err.response?.data?.message || "更新失敗", "error");
  } finally {
    saving.value = false;
  }
}
</script>
