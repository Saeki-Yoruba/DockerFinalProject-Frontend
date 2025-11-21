<template>
  <div
    class="avatar-wrap"
    :class="{ dragover: isDragOver }"
    @dragenter.prevent="isDragOver = true"
    @dragover.prevent="isDragOver = true"
    @dragleave.prevent="isDragOver = false"
    @drop.prevent="onDrop"
  >
    <!-- 頭像圖片 -->
    <img
      :src="displaySrc"
      class="avatar-img"
      :style="{ width: size + 'px', height: size + 'px' }"
    />

    <!-- Loading 狀態 -->
    <div
      v-if="isUploading"
      class="loading-overlay d-flex align-items-center justify-content-center"
    >
      <div class="spinner-border text-light" role="status">
        <span class="visually-hidden">上傳中...</span>
      </div>
    </div>

    <!-- Overlay 操作區 -->
    <div
      class="overlay d-flex flex-column align-items-center justify-content-center gap-2"
    >
      <button
        type="button"
        class="btn btn-outline-light btn-sm"
        @click="pickFile"
      >
        選擇檔案
      </button>
      <div v-if="fileName" class="badge bg-secondary">{{ fileName }}</div>
      <button
        type="button"
        class="btn btn-outline-warning btn-sm"
        :disabled="!fileName"
        @click="clearPicked"
      >
        清除
      </button>
    </div>

    <!-- 隱藏 input -->
    <input
      ref="fileInput"
      type="file"
      accept="image/*"
      class="d-none"
      @change="onFileChange"
    />
  </div>
</template>

<script setup>
import { computed, ref, watch } from "vue";
import { uploadImage } from "@/services/imageService";

const props = defineProps({
  modelValue: { type: String, default: "" },
  size: { type: Number, default: 160 },
  placeholder: {
    type: String,
    default:
      "data:image/svg+xml;utf8," +
      encodeURIComponent(`
      <svg xmlns="http://www.w3.org/2000/svg" width="160" height="160">
        <circle cx="80" cy="80" r="80" fill="#1f2937"/>
        <text x="50%" y="50%" fill="#94a3b8" font-size="14" text-anchor="middle" dominant-baseline="middle">
          頭像
        </text>
      </svg>
    `),
  },
});
const emit = defineEmits(["update:modelValue", "clear"]);

const fileInput = ref(null);
const isDragOver = ref(false);
const fileName = ref("");
const localPreview = ref("");
const isUploading = ref(false);
const initialAvatar = ref(props.modelValue);

// 父層有變更時，更新 initialAvatar
watch(
  () => props.modelValue,
  (val) => {
    if (!localPreview.value && val) {
      initialAvatar.value = val;
    }
  }
);

// 顯示優先順序：本地預覽 > modelValue > 初始頭像 > placeholder
const displaySrc = computed(
  () =>
    localPreview.value ||
    props.modelValue ||
    initialAvatar.value ||
    props.placeholder
);

function pickFile() {
  console.log("[AvatarUploader] 使用者點擊了選擇檔案按鈕");
  fileInput.value?.click();
}

function readAsDataURL(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

async function handleFile(file) {
  if (!file || !file.type.startsWith("image/")) {
    console.warn("[AvatarUploader] 檔案類型不合法:", file?.type);
    return;
  }

  console.log("[AvatarUploader] 準備處理檔案:", file.name);
  fileName.value = file.name;

  // 先顯示本地預覽
  localPreview.value = await readAsDataURL(file);

  try {
    isUploading.value = true;
    const url = await uploadImage(file);
    console.log("[AvatarUploader] 後端回傳 URL:", url);

    emit("update:modelValue", url);
    localPreview.value = url;
  } catch (err) {
    console.error("[AvatarUploader] 上傳失敗", err);
    Swal.fire("錯誤", "圖片上傳失敗，請稍後再試", "error");
  } finally {
    isUploading.value = false;
  }
}

function onFileChange(e) {
  handleFile(e.target.files[0]);
}

function onDrop(e) {
  isDragOver.value = false;
  handleFile(e.dataTransfer.files[0]);
}

function clearPicked() {
  console.log("[AvatarUploader] 使用者清除了已選檔案");
  fileName.value = "";
  localPreview.value = "";

  // 回到原本頭像
  emit("update:modelValue", initialAvatar.value || null);
  emit("clear");
}
</script>

<style scoped>
.avatar-wrap {
  position: relative;
  border-radius: 50%;
  overflow: hidden;
  background: #0f172a;
}

.avatar-img {
  border-radius: 50%;
  object-fit: contain;
  background-color: #0f172a;
  width: 100%;
  height: 100%;
}
/* Loading 覆蓋層 */
.loading-overlay {
  position: absolute;
  inset: 0;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.4);
  z-index: 10;
}

.overlay {
  position: absolute;
  inset: 0;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.55);
  opacity: 0;
  transition: opacity 0.15s ease-in-out;
  z-index: 5;
}

.avatar-wrap:hover .overlay {
  opacity: 1;
}

.avatar-wrap.dragover {
  outline: 2px dashed #3b82f6;
  outline-offset: -6px;
}
</style>
