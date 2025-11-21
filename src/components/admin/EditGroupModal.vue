<template>
  <div class="modal fade" id="editGroupModal" tabindex="-1" ref="modalRef">
    <div class="modal-dialog">
      <div class="modal-content">
        <form @submit.prevent="handleSave">
          <div class="modal-header">
            <h5 class="modal-title">編輯群組</h5>
            <button type="button" class="btn-close" @click="hide"></button>
          </div>

          <div class="modal-body">
            <!-- ID (顯示不可編輯) -->
            <div class="mb-3">
              <label class="form-label">群組 ID</label>
              <input v-model="localData.id" class="form-control" disabled />
            </div>

            <!-- 名稱 -->
            <div class="mb-3">
              <label class="form-label">群組名稱</label>
              <input v-model="localData.categoryName" class="form-control" />
            </div>

            <!-- 描述 -->
            <div class="mb-3">
              <label class="form-label">描述</label>
              <textarea
                v-model="localData.description"
                class="form-control"
                rows="3"
              ></textarea>
            </div>
          </div>

          <div class="modal-footer">
            <button type="submit" class="btn btn-primary">儲存</button>
            <button type="button" class="btn btn-secondary" @click="hide">
              取消
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, onMounted } from "vue";

const props = defineProps({
  modelValue: Object,
});
const emit = defineEmits(["update:modelValue", "save"]);

const localData = ref({ ...props.modelValue });

// 監聽外部資料變動
watch(
  () => props.modelValue,
  (val) => (localData.value = { ...val })
);

const modalRef = ref(null);
let modal = null;

function show() {
  modal.show();
}
function hide() {
  modal.hide();
}

function handleSave() {
  const payload = {
    id: localData.value.id,
    categoryName: localData.value.categoryName,
    description: localData.value.description,
  };
  emit("save", payload);
  hide();
}

onMounted(() => {
  modal = new bootstrap.Modal(modalRef.value);
});

defineExpose({ show, hide });
</script>
