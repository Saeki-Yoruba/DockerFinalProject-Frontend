<template>
  <div class="card mb-3 shadow-sm">
    <div class="card-body">
      <h5 class="card-title">新增權限</h5>
      <form @submit.prevent="handleSubmit">
        <div class="row g-3">
          <div class="col-md-2">
            <select v-model="form.categoryId" class="form-select">
              <option disabled value="">選擇分類</option>
              <option v-for="g in categories" :key="g.id" :value="g.id">
                {{ g.categoryName }}
              </option>
            </select>
          </div>
          <div class="col-md-2">
            <input
              v-model="form.code"
              class="form-control"
              pattern="^[A-Z]+_[A-Z]+$"
              placeholder="權限代碼 (USER_READ)"
            />
          </div>
          <div class="col-md-1">
            <select v-model="form.httpMethod" class="form-select">
              <option
                v-for="m in ['GET', 'POST', 'PUT', 'DELETE', 'PATCH']"
                :key="m"
              >
                {{ m }}
              </option>
            </select>
          </div>
          <div class="col-md-3">
            <input
              v-model="form.url"
              class="form-control"
              pattern="^\/[\\w-]+(\/[\\w\\-{}*]+)*$"
              placeholder="/api/users/**"
            />
          </div>
          <div class="col-md-3">
            <input
              v-model="form.description"
              class="form-control"
              placeholder="描述"
            />
          </div>
          <div class="col-auto text-end">
            <button class="btn btn-primary px-4" :disabled="saving">
              新增
            </button>
          </div>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, watch } from "vue";

const props = defineProps({
  categories: { type: Array, default: () => [] },
  saving: { type: Boolean, default: false },
});
const emit = defineEmits(["submit"]);

const form = ref({
  categoryId: "",
  code: "",
  httpMethod: "GET",
  url: "",
  description: "",
  isAvailable: true,
});

function resetForm() {
  form.value = {
    categoryId: "",
    code: "",
    httpMethod: "GET",
    url: "",
    description: "",
    isAvailable: true,
  };
}

function handleSubmit() {
  if (!form.value.categoryId) {
    Swal.fire("提示", "請選擇分類", "warning");
    return;
  }
  emit("submit", { ...form.value });
  resetForm();
}

defineExpose({ resetForm });
</script>
