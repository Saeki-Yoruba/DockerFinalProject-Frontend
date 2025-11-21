<template>
    <div class="merchant-dark p-3">
        <!-- Header -->
        <header class="d-flex align-items-center justify-content-between mb-3">
            <h2 class="h5 mb-0">商品分類管理</h2>
            <button class="btn btn-success btn-sm" @click="openCreate">
                <i class="fa fa-plus me-1"></i> 新增分類
            </button>
        </header>

        <!-- Table -->
        <div class="table-responsive">
            <table class="table table-dark align-middle category-table w-auto mx-auto">
                <thead>
                    <tr>
                        <!-- <th style="width: 60px">ID</th> -->
                        <th style="width: 400px">分類名稱</th>
                        <th style="width: 200px" class="text-center">狀態</th>
                        <th style="width: 500px" class="text-center">操作</th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="c in categories" :key="c.id">
                        <td class="fw-semibold">{{ c.categoryName }}</td>
                        <td class="text-center">
                            <span :class="c.isActive ? 'badge bg-success' : 'badge bg-secondary'">
                                {{ c.isActive ? '啟用' : '停用' }}
                            </span>
                        </td>
                        <td class="text-center">
                            <div class="d-flex justify-content-center gap-2">
                                <!-- 編輯 -->
                                <button class="btn btn-outline-info btn-sm" @click="openEdit(c)">
                                    <i class="fa fa-edit me-1"></i> 編輯
                                </button>
                                <!-- 停用/啟用 -->
                                <button class="btn btn-sm"
                                    :class="c.isActive ? 'btn-outline-warning' : 'btn-outline-success'"
                                    @click="toggleStatus(c)">
                                    <i :class="c.isActive ? 'fa fa-ban me-1' : 'fa fa-check me-1'"></i>
                                    {{ c.isActive ? '停用' : '啟用' }}
                                </button>
                                <!-- 刪除 -->
                                <!-- <button class="btn btn-outline-danger btn-sm" :disabled="c.isActive"
                                    @click="confirmDelete(c)">
                                    <i class="fa fa-trash me-1"></i> 刪除
                                </button> -->
                            </div>
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>

        <!-- 空狀態 -->
        <div v-if="categories.length === 0" class="text-center py-4">
            <p class="text-muted">尚無分類資料</p>
        </div>

        <!-- Modal -->
        <CategoryModal v-if="modalOpen" :mode="modalMode" :initial="editing" @cancel="modalOpen = false"
            @submit="onSubmit" />
    </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import api from '@/plugins/axios'
import CategoryModal from '@/components/product/CategoryModal.vue'


const categories = ref([])
const loading = ref(false)
const submitting = ref(false)
const currentActionId = ref(null)

// modal 狀態
const modalOpen = ref(false)
const modalMode = ref('create')
const editing = ref({})

// 載入分類列表
async function loadCategories() {
    loading.value = true
    try {
        const res = await api.get('/admin/categories')
        categories.value = res.data
        console.log('載入分類成功', res.data);
    } catch (error) {
        handleApiError('載入分類失敗:', error)
        console.error('載入分類失敗:', error)
    } finally {
        loading.value = false
    }

}

// 新增
function openCreate() {
    modalMode.value = 'create'
    editing.value = { categoryName: '', isActive: true }
    modalOpen.value = true
}

// 編輯
function openEdit(c) {
    modalMode.value = 'edit'
    editing.value = { ...c }
    modalOpen.value = true
}

// 停用/啟用
async function toggleStatus(c) {
    const action = c.isActive ? 'disable' : 'enable'
    const actionText = c.isActive ? '停用' : '啟用'
    const category = { ...c }
    try {
        submitting.value = true
        currentActionId.value = category.id

        await api.put(`/admin/categories/${category.id}/${action}`)

        // 更新本地狀態
        c.isActive = !c.isActive

        Swal.fire({
            icon: 'success',
            title: '成功',
            text: `分類已${actionText}`,
            timer: 1500,
            showConfirmButton: true
        })

        console.log(`${actionText}分類成功`, category.categoryName);

    } catch (error) {
        console.error(`${actionText}分類失敗`, error)
        handleApiError(error, `${actionText}分類失敗`)
    } finally {
        submitting.value = false
        currentActionId.value = null
    }
}

// 刪除
function confirmDelete(category) {
    Swal.fire({
        title: `確定刪除「${category.categoryName}」嗎？`,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: '刪除',
        confirmButtonColor: '#d33',
        cancelButtonText: '取消'
    }).then(async (result) => {
        if (result.isConfirmed) {
            await deleteCategory(category)
        }
    })
}

// 刪除分類
async function deleteCategory(category) {
    try {
        submitting.value = true
        currentActionId.value = category.id

        await api.delete(`/admin/categories/${category.id}`)

        // 從本地列表移除
        categories.value = categories.value.filter(c => c.id !== category.id)

        Swal.fire({
            icon: 'success',
            title: '成功',
            text: '分類已刪除',
            timer: 1500,
            showConfirmButton: true
        })

        console.log('刪除分類成功', category.categoryName);

    } catch (error) {
        console.error('刪除分類失敗', error)
        handleApiError(error, '刪除分類失敗')
    } finally {
        submitting.value = false
        currentActionId.value = null
    }
}

// 提交 modal (新增或編輯)
async function onSubmit(payload) {
    try {
        submitting.value = true

        if (modalMode.value === 'create') {
            // 新增分類
            const response = await api.post('/admin/categories', {
                categoryName: payload.categoryName
            })

            console.log('新增分類回應:', response.data)

            // 檢查後端回應格式
            if (response.data.success) {
                // 重新載入列表以獲取最新資料
                await loadCategories()

                Swal.fire({
                    icon: 'success',
                    title: '成功',
                    text: response.data.message || '新增分類完成',
                    timer: 1500,
                    showConfirmButton: false
                })

                console.log('新增的分類:', response.data.category)
            } else {
                throw new Error(response.data.message || '新增分類失敗')
            }

        } else {
            // 編輯分類
            const response = await api.put(`/admin/categories/${editing.value.id}`, {
                categoryName: payload.categoryName
            })

            console.log('編輯分類回應:', response.data)

            if (response.data.success) {
                // 更新本地資料
                const index = categories.value.findIndex(c => c.id === editing.value.id)
                if (index >= 0) {
                    categories.value[index] = {
                        ...categories.value[index],
                        ...response.data.category
                    }
                }

                Swal.fire({
                    icon: 'success',
                    title: '成功',
                    text: response.data.message || '分類已更新',
                    timer: 1500,
                    showConfirmButton: false
                })

                console.log('更新的分類:', response.data.category)
            } else {
                throw new Error(response.data.message || '更新分類失敗')
            }
        }

        modalOpen.value = false

    } catch (error) {
        console.error('提交失敗:', error)
        handleApiError(error, modalMode.value === 'create' ? '新增分類失敗' : '更新分類失敗')
    } finally {
        submitting.value = false
    }
}

// 統一錯誤處理
function handleApiError(error, defaultMessage) {
    let errorMessage = defaultMessage

    if (error.response) {
        // 後端回應錯誤
        const status = error.response.status
        const data = error.response.data

        switch (status) {
            case 400:
                errorMessage = data.message || '請求參數錯誤'
                break
            case 409:
                errorMessage = data.message || '分類名稱已存在或包含相關資料'
                break
            case 404:
                errorMessage = data.message || '找不到指定的分類'
                break
            case 500:
                errorMessage = '伺服器內部錯誤，請稍後再試'
                break
            default:
                errorMessage = data.message || defaultMessage
        }
    } else if (error.request) {
        // 網路錯誤
        errorMessage = '網路連線錯誤，請檢查網路狀態'
    }

    Swal.fire({
        icon: 'error',
        title: '錯誤',
        text: errorMessage
    })
}

// 組件掛載時載入資料
onMounted(() => {
    loadCategories()
})

</script>

<style scoped>
.category-table {
    margin-top: 30px;
    border-collapse: separate;
    border-spacing: 0 6px;
}

.category-table thead th {
    background: #1f2937;
    border: none;
    font-weight: 600;
    color: #cbd5e1;
}

.category-table tbody tr {
    background: #111827;
    transition: background 0.2s;
}

.category-table tbody tr:hover {
    background: #1e293b;
}
</style>
