<template>
    <canvas ref="canvasRef" class="w-100" id="stage"
        style="height:70vh; background:#0b1220; border:1px dashed #fff; border-radius:12px;" @click="onClick" />
</template>

<script setup>
import { onMounted, onBeforeUnmount, ref, watch } from 'vue'
import floorplan from '@/assets/table/table.png'

const canvasWidth = ref(0)

onMounted(() => {
    if (canvasRef.value) {
        canvasWidth.value = canvasRef.value.clientWidth
    }
})


const COLORS = { available: '#22c55e', reserved: '#8b5cf6', occupied: '#ef4444', cleaning: '#f59e0b', text: '#e5e7eb', shadow: '#0b1020' }

const props = defineProps({
    tables: { type: Array, required: true },
    backgroundSrc: { type: String, default: floorplan } // 新增底圖 prop
})
const emit = defineEmits(['table-click'])

const STATUS_TO_COLOR = {
    empty: COLORS.available,
    dining: COLORS.occupied,
    booked: COLORS.reserved,
    cleaning: COLORS.cleaning
}


const TABLE_W = 120, TABLE_H = 80, R = 12
const DPR = Math.max(1, window.devicePixelRatio || 1)

const canvasRef = ref(null)
let ctx
let bgImage = new Image()

if (props.backgroundSrc) {
    bgImage.src = props.backgroundSrc
    bgImage.onload = () => {
        drawAll()
    }
}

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
    if (!ctx) return
    const canvas = canvasRef.value
    ctx.clearRect(0, 0, canvas.width / DPR, canvas.height / DPR)


    // 1. 畫底圖
    if (bgImage && bgImage.complete) {
        ctx.drawImage(bgImage, 0, 0, canvas.width / DPR, canvas.height / DPR)
    }

    props.tables.forEach(t => {
        ctx.save()
        ctx.shadowColor = COLORS.shadow
        ctx.shadowBlur = 8
        roundRect(t.posX, t.posY, TABLE_W, TABLE_H, R, STATUS_TO_COLOR[t.isAvailable] || COLORS.available)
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
    ctx.fillStyle = COLORS.text
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.font = '16px system-ui'
    ctx.fillText(text, cx, cy)
}

function hit(x, y) {
    for (let i = props.tables.length - 1; i >= 0; i--) {
        const t = props.tables[i]
        if (x >= t.posX && x <= t.posX + TABLE_W &&
            y >= t.posY && y <= t.posY + TABLE_H) return t
    }
    return null
}

function onClick(e) {
    const canvas = canvasRef.value
    const rect = canvas.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    const t = hit(x, y)
    if (t) {
        emit('table-click', t)
    }
}

function resize() {
    setHiDPI()
    drawAll()
}

onMounted(() => {
    const canvas = canvasRef.value
    ctx = canvas.getContext('2d')
    resize()
    window.addEventListener('resize', resize)
})

onBeforeUnmount(() => {
    window.removeEventListener('resize', resize)
})

watch(() => props.tables.map(t => ({ id: t.id, posX: t.posX, posY: t.posY, isAvailable: t.isAvailable })), drawAll, { deep: true })
</script>
