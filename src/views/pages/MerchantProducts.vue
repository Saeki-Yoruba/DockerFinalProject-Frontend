<template>
    <div class="merchant-dark p-3">
        <!-- Header -->
        <header class="d-flex align-items-center justify-content-between mb-3 topbar">
            <h2 class="h5 mb-0">商品管理</h2>
            <div class="d-flex gap-2">
                <input v-model.trim="keyword" type="search"
                    class="form-control form-control-sm bg-dark text-light border-secondary" placeholder="搜尋名稱…"
                    style="width: 220px" @keyup.enter="doSearch" />
                <!-- 綁定 click 到 doSearch（不加 muted） -->
                <button class="btn btn-primary btn-sm" @click="doSearch">搜尋商品</button>

                <!-- 新增商品按鈕 -->
                <button class="btn btn-success btn-sm" @click="openCreate">
                    <i class="fa fa-plus me-1"></i> 新增商品
                </button>
            </div>
        </header>

        <!-- 分類篩選 -->
        <div class="mb-3">
            <select v-model="selectedCategoryId" class="form-select form-select-sm bg-dark text-light border-secondary"
                style="width: 200px" @change="loadProducts">
                <option value="">所有分類</option>
                <option v-for="category in categories" :key="category.id" :value="category.id">
                    {{ category.categoryName }}
                </option>
            </select>
        </div>

        <!-- Table -->
        <div class="table-responsive">
            <table class="table table-dark align-middle product-table">
                <thead>
                    <tr>
                        <th style="width: 92px">圖片</th>
                        <th style="width: 150px">名稱</th>
                        <th style="width: 100px">分類</th>
                        <th style="width: 110px" class="text-center">價格</th>
                        <th>描述</th>
                        <th style="width: 250px" class="text-center">操作</th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="p in displayedProducts" :key="p.id">
                        <td>
                            <img :src="getImageUrl(p.image)" alt="商品圖片" class="rounded shadow-sm"
                                style="width:80px;height:80px;object-fit:cover" @error="handleImageError" />
                        </td>
                        <td class="fw-semibold">{{ p.name }}</td>
                        <td>{{ getCategoryNameFromProduct(p) }}</td>
                        <td class="text-center text-info fw-bold">{{ p.price }}</td>
                        <td>{{ p.description || '無描述' }}</td>
                        <td class="text-center">
                            <div class="d-flex justify-content-center gap-2">
                                <!-- 編輯 -->
                                <button class="btn btn-outline-info btn-sm" @click="openEdit(p)">
                                    <i class="fa fa-edit me-1"></i> 編輯
                                </button>
                                <!-- 上架/下架 -->
                                <button class="btn btn-sm"
                                    :class="p.isAvailable ? 'btn-outline-warning' : 'btn-outline-success'"
                                    :disabled="submitting && currentActionId === p.id" @click="toggleStatus(p)">
                                    <i :class="p.isAvailable ? 'fa fa-ban me-1' : 'fa fa-check me-1'"></i>
                                    {{ p.isAvailable ? '下架' : '上架' }}
                                </button>
                                <!-- 刪除
                                <button class="btn btn-outline-danger btn-sm"
                                    :disabled="submitting && currentActionId === p.id" @click="confirmDelete(p)">
                                    <i class="fa fa-trash me-1"></i> 刪除
                                </button> -->
                            </div>
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>

        <!-- 無資料狀態 -->
        <div v-if="!loading && displayedProducts.length === 0" class="text-center py-4">
            <p v-if="keyword">
                找不到與「{{ keyword }}」相符的商品
            </p>
            <p v-else>
                尚無商品資料
            </p>
        </div>

        <!-- Modal -->
        <ProductModal v-model:open="modalOpen" :mode="modalMode" :initial="editing" :categories="categories"
            @submit="onSubmit" />
    </div>
</template>

<script setup>
import { onMounted, reactive, ref, computed, watch } from 'vue' // ← 加了 watch
import { useToast } from 'vue-toastification'
import { DarkSwal } from '@/plugins/swal'
import ProductModal from '../../components/product/ProductModal.vue'
import api from '@/plugins/axios'

const toast = useToast()

// 狀態
const products = ref([])
const categories = ref([])
const loading = ref(true)
const submitting = ref(false)
const currentActionId = ref(null) // 目前正在操作的商品 ID
const selectedCategoryId = ref('')
const keyword = ref('')
const hasSearched = ref(false) // ← 是否按過搜尋

// Modal 狀態
const modalOpen = ref(false)
const modalMode = ref('create')
const editing = ref(null)

// 顯示的商品列表（根據搜尋和分類篩選）
const displayedProducts = computed(() => {
    let filtered = products.value

    // 分類篩選
    if (selectedCategoryId.value) {
        filtered = filtered.filter(p => p.productCategory?.id === parseInt(selectedCategoryId.value))
    }

    // 關鍵字搜尋
    if (keyword.value.trim()) {
        const k = keyword.value.toLowerCase()
        filtered = filtered.filter(p => p.name.toLowerCase().includes(k))
    }

    return filtered
})

// 載入所有商品
async function loadProducts() {
    loading.value = true
    try {
        const res = await api.get('/admin/products')
        products.value = res.data
        console.log('載入商品成功', res.data)
    } catch (error) {
        handleApiError('載入商品失敗:', error)
        console.error('載入商品失敗:', error)
    } finally {
        loading.value = false
    }
}

// 載入分類列表
async function loadCategories() {
    try {
        const res = await api.get('/admin/categories')
        categories.value = res.data
        console.log('載入分類成功', res.data)
    } catch (error) {
        console.error('載入分類失敗:', error)
    }
}

// 搜尋功能
function doSearch() {
    // 搜尋邏輯已在 computed 中處理
    console.log('搜尋商品:', keyword.value)
}

// 直接從商品物件中獲取分類名稱（推薦使用這個）
function getCategoryNameFromProduct(product) {
    if (product.productCategory && product.productCategory.categoryName) {
        return product.productCategory.categoryName
    }
    return '未分類'
}

// 處理圖片 URL
function getImageUrl(image) {
    if (!image) return '/images/no-image.png' // 預設圖片
    if (image.startsWith('data:')) return image // base64
    if (image.startsWith('http')) return image // 網址
    return `/${image}` // 本地圖片路徑
}

// 圖片載入失敗處理
function handleImageError(event) {
    event.target.src = '/images/no-image.png'
}

// 新增商品
function openCreate() {
    modalMode.value = 'create'
    editing.value = {
        name: '',
        price: 0,
        description: '',
        image: '',
        categoryId: selectedCategoryId.value || (categories.value[0]?.id || '')
    }
    modalOpen.value = true
}

// 編輯商品
function openEdit(product) {
    modalMode.value = 'edit'
    editing.value = {
        ...product,
        categoryId: product.productCategory?.id || ''
    }
    modalOpen.value = true
}

// 上架/下架切換
async function toggleStatus(product) {
    const action = product.isAvailable ? 'disable' : 'enable'
    const actionText = product.isAvailable ? '下架' : '上架'

    try {
        submitting.value = true
        currentActionId.value = product.id

        await api.put(`/admin/products/${product.id}/${action}`)

        // 更新本地狀態
        product.isAvailable = !product.isAvailable

        DarkSwal.fire({
            icon: 'success',
            title: '成功',
            text: `商品已${actionText}`,
            timer: 1500,
            showConfirmButton: false
        })

        console.log(`${actionText}商品成功`, product.name)

    } catch (error) {
        console.error(`${actionText}商品失敗`, error)
        handleApiError(error, `${actionText}商品失敗`)
    } finally {
        submitting.value = false
        currentActionId.value = null
    }
}

// 刪除確認
function confirmDelete(product) {
    DarkSwal.fire({
        title: `確定刪除「${product.name}」嗎？`,
        text: '此操作無法復原',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: '刪除',
        confirmButtonColor: '#d33',
        cancelButtonText: '取消'
    }).then(async (result) => {
        if (result.isConfirmed) {
            await deleteProduct(product)
        }
    })
}

// 刪除商品
async function deleteProduct(product) {
    try {
        submitting.value = true
        currentActionId.value = product.id

        await api.delete(`/admin/products/${product.id}`)

        // 從本地列表移除
        products.value = products.value.filter(p => p.id !== product.id)

        DarkSwal.fire({
            icon: 'success',
            title: '成功',
            text: '商品已刪除',
            timer: 1500,
            showConfirmButton: true
        })

        console.log('刪除商品成功', product.name)

    } catch (error) {
        console.error('刪除商品失敗', error)
        handleApiError(error, '刪除商品失敗')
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
            // 新增商品
            const requestData = {
                name: payload.name,
                price: payload.price,
                description: payload.description,
                image: payload.image,
                categoryId: payload.categoryId
            }

            const response = await api.post('/admin/products', requestData)

            console.log('新增商品回應:', response.data)

            // 修正：檢查 HTTP 狀態碼而不是 response.data.success
            if (response.status >= 200 && response.status < 300) {
                // 重新載入商品列表
                await loadProducts()

                DarkSwal.fire({
                    icon: 'success',
                    title: '成功',
                    text: response.data.message || '新增商品完成',
                    timer: 1500,
                    showConfirmButton: true
                })

                console.log('新增的商品:', response.data.product)
            } else {
                throw new Error(response.data.message || '新增商品失敗')
            }

        } else {
            // 編輯商品
            const requestData = {
                name: payload.name,
                price: payload.price,
                description: payload.description,
                image: payload.image,
                categoryId: payload.categoryId
            }

            const response = await api.put(`/admin/products/${editing.value.id}`, requestData)

            console.log('編輯商品回應:', response.data)

            // 修正：檢查 HTTP 狀態碼而不是 response.data.success
            if (response.status >= 200 && response.status < 300) {
                // 更新本地資料
                const index = products.value.findIndex(p => p.id === editing.value.id)
                if (index >= 0) {
                    // 重新載入商品列表以獲取最新資料
                    await loadProducts()
                }

                DarkSwal.fire({
                    icon: 'success',
                    title: '成功',
                    text: response.data.message || '商品已更新',
                    timer: 1500,
                    showConfirmButton: true
                })


                console.log('更新的商品:', response.data.product)
            } else {
                throw new Error(response.data.message || '更新商品失敗')
            }
        }

        modalOpen.value = false

    } catch (error) {
        console.error('提交失敗:', error)
        handleApiError(error, modalMode.value === 'create' ? '新增商品失敗' : '更新商品失敗')
    } finally {
        submitting.value = false
    }
}

// 統一錯誤處理
function handleApiError(error, defaultMessage) {
    let errorMessage = defaultMessage

    if (error.response) {
        const status = error.response.status
        const data = error.response.data

        switch (status) {
            case 400:
                errorMessage = data.message || '請求參數錯誤'
                break
            case 404:
                errorMessage = data.message || '找不到指定的商品'
                break
            case 409:
                errorMessage = data.message || '商品名稱已存在或包含相關資料'
                break
            case 500:
                errorMessage = '伺服器內部錯誤，請稍後再試'
                break
            default:
                errorMessage = data.message || defaultMessage
        }
    } else if (error.request) {
        errorMessage = '網路連線錯誤，請檢查網路狀態'
    }

    Swal.fire({
        icon: 'error',
        title: '錯誤',
        text: errorMessage
    })
}

// 組件掛載時載入資料
onMounted(async () => {
    await loadCategories()
    await loadProducts()
})
</script>

<style scoped>
/* 表格美化 */
.product-table {
    width: 1640px;
    border-collapse: separate;
    border-spacing: 0 8px;
}

.product-table thead th {
    background: #1f2937;
    border: none;
    font-weight: 600;
    color: #cbd5e1;
}

.product-table tbody tr {
    background: #111827;
    transition: background 0.2s;
}

.product-table tbody tr:hover {
    background: #1e293b;
}

.product-table td {
    border: none;
    vertical-align: middle;
}

/* 按鈕 */
.btn-outline-info {
    border-color: #3b82f6;
    color: #3b82f6;
}

.btn-outline-info:hover {
    background: #3b82f6;
    color: #fff;
}

.btn-outline-danger {
    border-color: #ef4444;
    color: #ef4444;
}

.btn-outline-danger:hover {
    background: #ef4444;
    color: #fff;
}
</style>
