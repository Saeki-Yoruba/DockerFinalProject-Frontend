<template>
  <div class="modal-backdrop fade show"></div>
  <div class="modal fade show d-block" tabindex="-1">
    <div class="modal-dialog">
      <div class="modal-content animate__animated" :class="animateClass">
        <div class="modal-header">
          <h5 class="modal-title">重設密碼</h5>
          <button type="button" class="btn-close" @click="close"></button>
        </div>
        <div class="modal-body">
          <div class="mb-3">
            <input
              v-model="form.password"
              type="password"
              class="form-control"
              placeholder="新密碼"
            />
          </div>
          <div>
            <input
              v-model="confirmPassword"
              type="password"
              class="form-control"
              placeholder="確認新密碼"
            />
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary" @click="close">取消</button>
          <button class="btn btn-primary" :disabled="saving" @click="submit">
            <span
              v-if="saving"
              class="spinner-border spinner-border-sm me-1"
            ></span>
            確認
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref } from "vue";
import api from "@/plugins/axios";

const props = defineProps({ initial: Object });
const emit = defineEmits(["close", "updated"]);

const form = reactive({
  id: props.initial?.id,
  password: "",
});

const confirmPassword = ref("");
const saving = ref(false);

async function submit() {
  if (!form.password || !confirmPassword.value) {
    Swal.fire("提示", "請輸入並確認新密碼", "warning");
    return;
  }
  if (form.password !== confirmPassword.value) {
    Swal.fire("錯誤", "兩次輸入的密碼不一致", "error");
    return;
  }

  saving.value = true;
  try {
    await api.put(`/staff/${form.id}`, {
      password: form.password,
    });
    Swal.fire("成功", "密碼已更新", "success");
    emit("updated"); // 通知父層刷新
    emit("close"); // 關閉 Modal
  } catch (err) {
    if (err.response && err.response.data) {
      const errData = err.response.data;
      Swal.fire({
        icon: "error",
        title: `${errData.error} (${errData.status})`,
        text: errData.message || "修改失敗",
      });
    } else {
      Swal.fire("錯誤", "無法連線到伺服器", "error");
    }
  } finally {
    saving.value = false;
  }
}

function close() {
  emit("close");
}
</script>
