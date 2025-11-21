<template>
  <div class="modal-backdrop fade show"></div>
  <div class="modal fade show d-block animate__animated animate__fadeInDown" tabindex="-1">
    <div class="modal-dialog modal-ng">
      <div class="modal-content">
        <!-- Header -->
        <div class="modal-header">
          <h5 class="modal-title">新增員工</h5>
          <button type="button" class="btn-close" @click="$emit('close')"></button>
        </div>

        <!-- Body -->
        <div class="modal-body">
          <!-- 頭像上傳 -->
          <label class="form-label">頭像</label>
          <ImageUploader v-model:preview="form.avatar" :height="300" @clear="form.avatar = ''" />

          <!-- 基本資料 -->
          <input v-model="form.email" class="form-control mb-2 mt-3" placeholder="Email" />
          <input v-model="form.password" type="password" class="form-control mb-2" placeholder="密碼" />
          <input v-model="form.nickname" class="form-control mb-2" placeholder="暱稱" />
          <input v-model="form.phoneNumber" class="form-control mb-2" placeholder="電話" />
          <input v-model="form.birthdate" type="date" class="form-control mb-2" />

          <!-- 角色選擇 -->
          <label class="form-label mt-3">角色</label>
          <div class="d-flex flex-wrap gap-3">
            <div v-for="r in roles" :key="r.code" class="form-check">
              <input class="form-check-input" type="checkbox" :value="r.code" v-model="form.roles"
                :id="'role-' + r.code" />
              <label class="form-check-label" :for="'role-' + r.code">{{
                r.name
              }}</label>
            </div>
          </div>
        </div>

        <!-- Footer -->
        <div class="modal-footer">
          <button class="btn btn-secondary" @click="$emit('close')">
            取消
          </button>
          <button class="btn btn-primary" @click="submit" :disabled="saving">
            <span v-if="saving" class="spinner-border spinner-border-sm me-1"></span>
            確認
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref, onMounted } from "vue";
import { DarkSwal } from "@/plugins/swal";
import api from "@/plugins/axios";
import ImageUploader from "@/components/util/ImageUploader.vue";

const props = defineProps({ initial: Object });
const emit = defineEmits(["submit", "close"]);

const form = reactive({
  email: "",
  password: "",
  nickname: "",
  phoneNumber: "",
  avatar: "",
  birthdate: "",
  roles: [],
});

const saving = ref(false);
const roles = ref([]);

async function fetchRoles() {
  try {
    const res = await api.get("/admin/roles/active/store");
    roles.value = res.data.filter(r => r.code !== "ROLE_OWNER");
  } catch (err) {
    console.error("載入角色失敗", err);
  }
}

async function submit() {
  saving.value = true;
  try {
    const res = await api.post("/staff", form);
    DarkSwal.fire("成功", "員工已新增", "success");
    emit("submit", res.data); // 通知父層刷新列表
    emit("close");
  } catch (err) {
    if (err.response && err.response.data) {
      const errData = err.response.data;
      DarkSwal.fire({
        icon: "error",
        title: `${errData.error} (${errData.status})`,
        text: errData.message || "新增失敗",
      });
    } else {
      DarkSwal.fire("錯誤", "無法連線到伺服器", "error");
    }
  } finally {
    saving.value = false;
  }
}

onMounted(fetchRoles);
</script>
