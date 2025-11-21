<template>
  <div class="modal fade" id="editPermissionModal" tabindex="-1" ref="modalRef">
    <div class="modal-dialog">
      <div class="modal-content">
        <form @submit.prevent="handleSave">
          <div class="modal-header">
            <h5 class="modal-title">編輯權限</h5>
            <button type="button" class="btn-close" @click="hide"></button>
          </div>

          <div class="modal-body">
            <!-- 代碼 (不能改) -->
            <div class="mb-3">
              <label class="form-label">代碼</label>
              <input v-model="localData.code" class="form-control" disabled />
            </div>

            <!-- 分類 -->
            <div class="mb-3">
              <label class="form-label">分類</label>
              <select v-model="localData.categoryId" class="form-select">
                <option v-for="g in categories" :key="g.id" :value="g.id">
                  {{ g.categoryName }}
                </option>
              </select>
            </div>

            <!-- 方法 -->
            <div class="mb-3">
              <label class="form-label">方法</label>
              <select v-model="localData.httpMethod" class="form-select">
                <option>GET</option>
                <option>POST</option>
                <option>PUT</option>
                <option>DELETE</option>
                <option>PATCH</option>
              </select>
            </div>

            <!-- URL -->
            <div class="mb-3">
              <label class="form-label">URL</label>
              <input v-model="localData.url" class="form-control" />
            </div>

            <!-- 描述 -->
            <div class="mb-3">
              <label class="form-label">描述</label>
              <input v-model="localData.description" class="form-control" />
            </div>
          </div>

          <div class="modal-footer">
            <button type="submit" class="btn btn-primary">儲存</button>
            <button type="button" class="btn btn-secondary" @click="hide">取消</button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, onMounted } from 'vue'

const props = defineProps({
  modelValue: Object,
  categories: {
    type: Array,
    default: () => [],
  },
})
const emit = defineEmits(['update:modelValue', 'save'])

const localData = ref({})

// 每次打開 Modal，重新帶入 modelValue
watch(
  () => props.modelValue,
  (val) => {
    if (val) {
      localData.value = { ...val }
      if (!localData.value.categoryId && props.categories.length) {
        const found = props.categories.find(c => c.categoryName === val.categoryName)
        if (found) localData.value.categoryId = found.id
      }
    }
  },
  { immediate: true }
)

const modalRef = ref(null)
let modal = null

function show() {
  modal.show()
}
function hide() {
  modal.hide()
}


function handleSave() {
  const payload = {
    categoryId: localData.value.categoryId,
    httpMethod: localData.value.httpMethod,
    url: localData.value.url,
    description: localData.value.description,
  }
  emit('save', { id: localData.value.id, payload })
  hide()
}

onMounted(() => {
  modal = new bootstrap.Modal(modalRef.value)
})

defineExpose({ show, hide })
</script>
