<template>
    <div class="content">
        <!-- Header -->
        <header class="bg-dark text-white px-3 py-2 d-flex justify-content-between align-items-center">
        <h1 class="h5 m-2">座位版面編輯（可拖曳）</h1>
        <div class="small text-white-50">拖曳桌子 → 儲存座標</div>
        </header>

        <!-- Main -->
        <main class="container-fluid" style="background:#000; padding:16px; min-height: calc(100vh - 56px);">
        <canvas ref="canvasRef" id="stage"></canvas>

        <div class="d-flex gap-3 mt-2">
            <button class="btn btn-success btn-sm" @click="saveLayout">儲存座標</button>
            <RouterLink to="/merchant/pos" class="btn btn-outline-light btn-sm">回 POS 營運頁</RouterLink>
        </div>
        </main>
    </div>
</template>

<script setup>
import { RouterLink } from 'vue-router'
import { onMounted, onBeforeUnmount, watch, ref } from 'vue'
import floorplan from '@/assets/table/table.png'
import api from "@/plugins/axios"

const canvasRef = ref(null)
let ctx
const DPR = Math.max(1, window.devicePixelRatio || 1)
const TABLE_W = 120, TABLE_H = 80, R = 12, PAD = 10, CLICK = 4, MARGIN = 20

const tables = ref([])

const bgImage = new Image()
bgImage.src = floorplan
bgImage.onload = () => drawAll()

onMounted(async () => {
    try {
        const { data } = await api.get('/restaurantTable/list');
        tables.value = data;
    } catch (err) {
        console.error(err);
    }
});

// --- Canvas & 繪圖 ---
function setHiDPI() {
    const canvas = canvasRef.value
    if (!canvas) return
    const cssW = canvas.clientWidth
    const cssH = canvas.clientHeight
    canvas.width = Math.max(640, cssW) * DPR
    canvas.height = Math.max(360, cssH) * DPR
    canvas.style.width = cssW + 'px'
    canvas.style.height = cssH + 'px'
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0)
}

function drawAll() {
    const canvas = canvasRef.value
    if (!canvas || !ctx) return
    ctx.clearRect(0, 0, canvas.width / DPR, canvas.height / DPR)

    // 畫底圖
    if (bgImage.complete) {
        ctx.drawImage(bgImage, 0, 0, canvas.width / DPR, canvas.height / DPR)
    }

    // 畫桌子
    tables.value.forEach(t => {
        ctx.save()
        ctx.shadowColor = '#0b1020'
        ctx.shadowBlur = 8
        const fill = isOverlapping(t, t.posX, t.posY) ? '#f87171' : '#60a5fa' // 重疊紅色
        roundRect(t.posX, t.posY, TABLE_W, TABLE_H, R, fill)
        ctx.restore()
        label(t.tableId, t.posX + TABLE_W / 2, t.posY + TABLE_H / 2)
    })
}

function roundRect(x, y, w, h, r, fill) {
    const rr = Math.min(r, w / 2, h / 2)
    ctx.beginPath()
    ctx.moveTo(x + rr, y)
    ctx.arcTo(x + w, y, x + w, y + h, rr)
    ctx.arcTo(x + w, y + h, x, y + h, rr)
    ctx.arcTo(x, y + h, x, y, rr)
    ctx.arcTo(x, y, x + w, y, rr)
    ctx.closePath()
    ctx.fillStyle = fill
    ctx.fill()
}

function label(text, cx, cy) {
    ctx.fillStyle = '#e5e7eb'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.font = '16px system-ui'
    ctx.fillText(text, cx, cy)
}

function clamp(v, min, max) { return Math.max(min, Math.min(max, v)) }

function isOverlapping(t, newX, newY) {
    for (let other of tables.value) {
        if (other.id === t.id) continue
        if (newX < other.posX + TABLE_W &&
            newX + TABLE_W > other.posX &&
            newY < other.posY + TABLE_H &&
            newY + TABLE_H > other.posY) {
            return true
        }
    }
    return false
}

function hit(x, y) {
    for (let i = tables.value.length - 1; i >= 0; i--) {
        const t = tables.value[i]
        if (x >= t.posX && x <= t.posX + TABLE_W &&
            y >= t.posY && y <= t.posY + TABLE_H) return t
    }
    return null
}

// --- 拖曳 ---
let drag = null
function onMouseDown(e) {
    const r = canvasRef.value.getBoundingClientRect()
    const x = e.clientX - r.left, y = e.clientY - r.top
    const t = hit(x, y)
    if (!t) return
    drag = { t, sx: x, sy: y, ox: t.posX, oy: t.posY, moved: false }
}

function onMouseMove(e) {
    if (!drag) return
    const r = canvasRef.value.getBoundingClientRect()
    const x = e.clientX - r.left, y = e.clientY - r.top
    const dx = x - drag.sx, dy = y - drag.sy
    if (!drag.moved && (Math.abs(dx) > CLICK || Math.abs(dy) > CLICK)) drag.moved = true
    if (drag.moved) {
        const newX = clamp(drag.ox + dx, PAD, canvasRef.value.width / DPR - PAD - TABLE_W)
        const newY = clamp(drag.oy + dy, PAD, canvasRef.value.height / DPR - PAD - TABLE_H)
        // 如果會重疊就不移動
        if (!isOverlapping(drag.t, newX, newY)) {
            drag.t.posX = newX
            drag.t.posY = newY
        }
        drawAll()
    }
}

function onMouseUp() { drag = null }

function resize() {
    setHiDPI()
    drawAll()
}

onMounted(() => {
    ctx = canvasRef.value.getContext('2d')
    resize()
    window.addEventListener('resize', resize)
    canvasRef.value.addEventListener('mousedown', onMouseDown)
    window.addEventListener('mousemove', onMouseMove)
    window.addEventListener('mouseup', onMouseUp)
})

onBeforeUnmount(() => {
    window.removeEventListener('resize', resize)
    canvasRef.value.removeEventListener('mousedown', onMouseDown)
    window.removeEventListener('mousemove', onMouseMove)
    window.removeEventListener('mouseup', onMouseUp)
})

// --- 儲存 ---
async function saveLayout() {
    const payload = tables.value.map(t => ({
        id: t.id,
        posX: Math.round(t.posX),
        posY: Math.round(t.posY)
    }));

    try {
        await api.put('/restaurantTable/layout', payload);
        alert('座標已成功更新！');
    } catch (err) {
        console.error(err);
        alert(err.response?.data?.message || err.message || '更新失敗');
    }
}

watch(tables, () => drawAll(), { deep: true })
</script>

<style scoped>
#stage {
    display: block;
    width: 100%;
    height: 70vh;
    border: 1px white dashed;
    border-radius: 12px;
    margin: 12px auto;
}

.content {
    min-height: 100vh;
    display: flex;
    flex-direction: column;
}
</style>
