<template>
    <div class="content">
        <!-- Header -->
        <header class="bg-dark text-white px-3 py-2 d-flex justify-content-between align-items-center">
            <h1 class="h5 m-2">POS 座位圖</h1>
            <div class="legend d-flex flex-wrap align-items-center gap-2 small">
                <span class="chip"><span class="dot" style="background:#22c55e;"></span> 空桌</span>
                <span class="chip"><span class="dot" style="background:#8b5cf6;"></span> 已預約</span>
                <span class="chip"><span class="dot" style="background:#ef4444;"></span> 使用中</span>
                <span class="chip"><span class="dot" style="background:#f59e0b;"></span> 清潔中</span>
            </div>
        </header>

        <!-- Canvas -->
        <main class="container-fluid" style="background:#0b1220; padding:16px; min-height: calc(100vh - 56px);">
            <PosCanvas :tables="tables" @table-click="openModal" />
            <div v-if="isOwner" class="d-flex gap-3 mt-3">
                <button class="btn btn-modern-primary" @click="showAddTableModal = true">
                    <i class="fa fa-plus me-1"></i> 新增桌位
                </button>

                <RouterLink to="/merchant/layout-editor" class="btn btn-modern-outline">
                    <i class="fa fa-edit me-1"></i> 前往版面編輯頁
                </RouterLink>
            </div>
        </main>

        <!-- 桌位操作 Modal -->
        <TableModal v-model:open="modalOpen" :table="currentTable" :empty-tables="emptyTables" @open-table="handleOpen"
            @close-table="handleClose" @move-table="handleMove" @clean-done="handleCleanDone" />

        <!-- 新增桌位 Modal -->
        <teleport to="body">
            <AddTableModal v-model:modelValue="showAddTableModal" @table-added="onTableAdded" />
        </teleport>
    </div>
</template>

<script setup>
import { ref, computed, onMounted } from "vue"
import { RouterLink, useRouter } from "vue-router"
import { useSessionStore } from "@/stores/sessionStore"
import api from "@/plugins/axios"
import PosCanvas from "../../components/pos/PosCanvas.vue"
import TableModal from "../../components/pos/TableModal.vue"
import AddTableModal from "../../components/pos/AddTableModal.vue"

const router = useRouter()
// 判斷是否為店長
const session = useSessionStore()
const isOwner = computed(() => session.hasRole("ROLE_OWNER"))

const tables = ref([])
const modalOpen = ref(false)
const currentTable = ref(null)
const showAddTableModal = ref(false)

const emptyTables = computed(() =>
    tables.value.filter(
        (t) => t.status === "available" && (!currentTable.value || t.id !== currentTable.value.id)
    )
)

onMounted(async () => {
    try {
        const res = await api.get('/restaurantTable/list')
        tables.value = res.data
    } catch (err) {
        console.error("取得桌子資料失敗:", err)
    }
})

function openModal(table) {
    currentTable.value = table
    modalOpen.value = true
}

/** 開桌 → 導去 QR 碼管理頁 */
async function handleOpen() {
    if (!currentTable.value) return
    try {
        router.push("/merchant/qr-codes")
    } catch (e) {
        console.error("開桌失敗", e)
        alert("開桌失敗，請稍後再試")
    } finally {
        modalOpen.value = false
    }
}

function handleClose() {
    if (!currentTable.value) return
    currentTable.value.status = "cleaning"
    currentTable.value.end = new Date().toTimeString().slice(0, 5)
    modalOpen.value = false
}

function handleMove(toId) {
    if (!currentTable.value || !toId) return
    const from = currentTable.value
    const to = tables.value.find((x) => x.id === toId)
    if (!to) return

    to.status = from.status
    to.start = from.start
    to.end = from.end

    from.status = "cleaning"
    delete from.start
    delete from.end

    modalOpen.value = false
}

function handleCleanDone() {
    if (!currentTable.value) return
    currentTable.value.status = "available"
    modalOpen.value = false
}

/** 新增桌位 */
async function onTableAdded(newTableData) {
    try {
        console.log('Sending:', {
            tableId: newTableData.tableId,
            capacity: newTableData.capacity
        });

        const { data: newTable } = await api.post('/restaurantTable/create', {
            tableId: newTableData.tableId,
            capacity: newTableData.capacity
        });

        tables.value.push(newTable); // 更新 PosCanvas 的桌位陣列
    } catch (err) {
        console.error(err);
        alert(err.response?.data?.message || err.message || '建立桌子失敗');
    }
}
</script>

<style scoped>
.content {
    min-height: 100vh;
    display: flex;
    flex-direction: column;
}

.legend .chip {
    display: flex;
    align-items: center;
    gap: 4px;
    background: rgba(255, 255, 255, 0.08);
    border-radius: 12px;
    padding: 2px 8px;
}

.legend .dot {
    width: 12px;
    height: 12px;
    border-radius: 50%;
    display: inline-block;
    flex-shrink: 0;
}

.btn-modern-primary {
    background: linear-gradient(135deg, #4e73df, #3751c5);
    border: none;
    color: #fff;
    font-weight: 600;
    padding: 0.5rem 1.2rem;
    border-radius: 8px;
    transition: all 0.2s ease-in-out;
    box-shadow: 0 3px 6px rgba(0, 0, 0, 0.2);
}

.btn-modern-primary:hover {
    background: linear-gradient(135deg, #3751c5, #2a3f9d);
    transform: translateY(-2px);
    box-shadow: 0 5px 12px rgba(0, 0, 0, 0.3);
}

.btn-modern-outline {
    border: 2px solid #ddd;
    background: transparent;
    color: #ddd;
    font-weight: 500;
    padding: 0.5rem 1.2rem;
    border-radius: 8px;
    transition: all 0.2s ease-in-out;
}

.btn-modern-outline:hover {
    background: rgba(255, 255, 255, 0.1);
    color: #fff;
    border-color: #fff;
}
</style>
