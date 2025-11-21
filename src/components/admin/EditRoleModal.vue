<template>
  <div
    class="modal fade"
    id="editRoleModal"
    tabindex="-1"
    aria-hidden="true"
    ref="modalRef"
  >
    <div class="modal-dialog">
      <div class="modal-content">
        <div class="modal-header">
          <h5 class="modal-title">編輯角色</h5>
          <button
            type="button"
            class="btn-close"
            data-bs-dismiss="modal"
          ></button>
        </div>
        <div class="modal-body">
          <form @submit.prevent="onSave">
            <div class="mb-3">
              <label class="form-label">角色代碼</label>
              <input v-model="localRole.code" class="form-control" disabled />
            </div>
            <div class="mb-3">
              <label class="form-label">角色名稱</label>
              <input v-model="localRole.name" class="form-control" />
            </div>
            <div class="mb-3">
              <label class="form-label">分類</label>
              <select v-model="localRole.category" class="form-select">
                <option value="STORE">STORE</option>
                <option value="USER">USER</option>
              </select>
            </div>
            <div class="text-end">
              <button class="btn btn-primary" type="submit">儲存</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, defineExpose } from "vue";

// Props: 外部傳入角色資料
const props = defineProps({
  modelValue: { type: Object, required: true },
});

// Emit: 通知父層更新
const emit = defineEmits(["update:modelValue", "save"]);

const modalRef = ref(null);
let modalInstance = null;

const localRole = ref({});

// 初始化 modal
watch(
  () => props.modelValue,
  (val) => {
    localRole.value = { ...val };
  },
  { immediate: true }
);

function show() {
  modalInstance = new bootstrap.Modal(modalRef.value);
  modalInstance.show();
}

function hide() {
  modalInstance?.hide();
}

function onSave() {
  emit("save", { ...localRole.value });
  hide();
}

defineExpose({ show, hide });
</script>
