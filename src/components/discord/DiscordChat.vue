<template>
    <div class="discord-chat">
        <div class="header">
            <h3>即時訂位通知</h3>
            <div :class="['status', connected ? 'online' : 'offline']">
                {{ connected ? 'Connected' : (errorMessage || 'Disconnected') }}
            </div>
        </div>
        <div class="messages" ref="msgList">
            <div v-for="(m, i) in messages" :key="i" class="message-card">
                <div class="message-header">
                    <strong class="author">{{ m.bookedName || 'System' }}</strong>
                    <span class="time">{{ formatTime(m.timestamp) }}</span>
                </div>
                <div class="message-content">
                    <div><strong>電話:</strong> {{ m.phoneNumber || '--' }}</div>
                    <div><strong>Email:</strong> {{ m.email || '--' }}</div>
                    <div><strong>人數:</strong> {{ m.people || '--' }}</div>
                    <div><strong>預約日:</strong> {{ m.reservationDate || '--' }}</div>
                </div>
            </div>
        </div>
        <div class="controls">
            <button v-if="!connected && !connecting" @click="connect">Connect</button>
            <div v-if="connecting">Connecting... (attempt {{ reconnectAttempts }})</div>
            <div v-if="errorMessage" class="error">{{ errorMessage }}</div>
        </div>
    </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, nextTick } from 'vue';
import SockJS from 'sockjs-client/dist/sockjs.js';
import { Client } from '@stomp/stompjs';

const messages = ref([]);
const input = ref('');
const connected = ref(false);
const connecting = ref(false);
const sending = ref(false);
const msgList = ref(null);
const errorMessage = ref('');
const canSend = ref(true);

let stompClient = null;
let socket = null;
let reconnectTimer = null;
let reconnectAttempts = 0;

const WS_ENDPOINT = '/ws';           // 不改全域，留在 component 內
const SUBSCRIBE_TOPIC = '/topic/booking';
const SEND_DEST = '/app/sendDiscord';

// 不改全域 token 存取方式：維持 localStorage 呼叫
function getAuthToken() {
    return localStorage.getItem('jwt');
}

function normalizeDto(dto) {
    const normalizedTimestamp = (() => {
        const t = dto?.timestamp || dto?.createdAt || dto?.time || dto?.ts;
        if (!t) return Date.now();
        if (typeof t === 'number') return t;
        if (/^\d+$/.test(String(t))) return Number(t);
        const parsed = Date.parse(String(t));
        return isNaN(parsed) ? Date.now() : parsed;
    })();

    return {
        author: dto?.author || dto?.userName || 'System',
        content: dto?.content || dto?.message || (dto?.msg ? dto.msg : JSON.stringify(dto)),
        timestamp: normalizedTimestamp
    };
}

// 建立 STOMP client，headers 與 query fallback 都在這裡處理
function createClient() {
    const token = getAuthToken();
    const sockUrl = token ? `${WS_ENDPOINT}?token=${encodeURIComponent(token)}` : WS_ENDPOINT;
    socket = new SockJS(sockUrl);

    const client = new Client({
        webSocketFactory: () => socket,
        debug: () => { },
        reconnectDelay: 0,
        heartbeatIncoming: 20000,
        heartbeatOutgoing: 20000,
        onConnect: (frame) => {
            reconnectAttempts = 0;
            connecting.value = false;
            connected.value = true;
            errorMessage.value = '';
            console.log('STOMP connected', frame);

            const subscription = client.subscribe(SUBSCRIBE_TOPIC, (msg) => {
                try {
                    const dto = JSON.parse(msg.body);

                    // 從後端 reservation 物件萃取需要的欄位
                    const normalized = {
                        author: 'System', // 若要顯示發送者可改為 dto.userName 等
                        phoneNumber: dto.phoneNumber || '',
                        email: dto.email || '',
                        people: dto.people ?? null,
                        bookedName: dto.bookedName || '',
                        reservationDate: dto.reservationDate || '',
                        // timestamp 保留 fallback 為 createdAt 或 now（避免 Invalid Date）
                        timestamp: (() => {
                            const t = dto.timestamp || dto.createdAt || dto.createdAtAt || dto.createdAt || dto.time;
                            if (!t) return Date.now();
                            if (typeof t === 'number') return t;
                            if (/^\d+$/.test(String(t))) return Number(t);
                            const parsed = Date.parse(String(t));
                            return isNaN(parsed) ? Date.now() : parsed;
                        })()
                    };

                    // 視你的 UI 而定，顯示 content 或直接把 normalized push 到 messages
                    // 這裡把 normalized push 進 messages，template 需要顯示相對欄位
                    messages.value.push(normalized);
                    limitMessages(500);
                    scrollToBottom();
                } catch (e) {
                    console.error('Failed to parse message', e, msg.body);
                    messages.value.push({ author: 'Server', content: msg.body, timestamp: Date.now() });
                    scrollToBottom();
                }
            });

            console.log('Subscribed to', SUBSCRIBE_TOPIC, 'id=', subscription && (subscription.id || 'n/a'));
        },
        onStompError: (frame) => {
            const msg = frame && frame.body ? frame.body : JSON.stringify(frame);
            console.error('STOMP error', msg);
            errorMessage.value = `Server error: ${msg}`;
            if (/unauthor/i.test(msg) || /401/.test(msg)) {
                canSend.value = false;
                disconnect();
            }
        },
        onWebSocketClose: () => {
            connected.value = false;
            connecting.value = false;
            scheduleReconnect();
        },
        onWebSocketError: (evt) => {
            console.error('WebSocket error', evt);
            errorMessage.value = 'WebSocket error';
            connecting.value = false;
            connected.value = false;
            scheduleReconnect();
        }
    });

    if (token) {
        client.connectHeaders = { Authorization: `Bearer ${token}` };
    }

    return client;
}

function connect() {
    // 避免重複建立
    if (stompClient && connected.value) return;
    if (stompClient) {
        try { stompClient.deactivate(); } catch { }
        stompClient = null;
    }

    connecting.value = true;
    errorMessage.value = '';
    stompClient = createClient();
    stompClient.activate();
}

function scheduleReconnect() {
    if (reconnectTimer) return;
    reconnectAttempts++;
    const delay = Math.min(30000, 1000 * Math.pow(2, Math.min(reconnectAttempts, 6)));
    reconnectTimer = setTimeout(() => {
        reconnectTimer = null;
        connect();
    }, delay);
}

function scrollToBottom() {
    nextTick(() => {
        const el = msgList.value;
        if (!el) return;
        el.scrollTop = el.scrollHeight;
    });
}

function formatTime(ts) {
    if (!ts) return '';
    // accept number (ms) or ISO string
    const n = (typeof ts === 'number') ? ts : (/^\d+$/.test(String(ts)) ? Number(ts) : Date.parse(String(ts)));
    const valid = !isNaN(n);
    if (!valid) return '';
    const d = new Date(n);
    return d.toLocaleString(); // 或 toLocaleTimeString() 根據你要顯示的粒度
}


function limitMessages(max) {
    if (messages.value.length > max) {
        messages.value.splice(0, messages.value.length - max);
    }
}

onMounted(() => {
    connect();
});

onBeforeUnmount(() => {
    if (reconnectTimer) clearTimeout(reconnectTimer);
    if (stompClient) stompClient.deactivate();
});

defineExpose({ messages })
</script>

<style scoped>
.discord-chat {
    max-width: 720px;
    margin: 20px auto;
    display: flex;
    flex-direction: column;
    height: 650px;
    border-radius: 12px;
    overflow: hidden;
    box-shadow: 0 6px 18px rgba(0, 0, 0, 0.15);
    background: #1f1f1f;
    color: #f0f0f0;
    font-family: 'Segoe UI', sans-serif;
}

.header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 16px 20px;
    background: linear-gradient(90deg, #7289da, #99aab5);
}

.header h3 {
    margin: 0;
    color: #fff;
}

.status {
    font-size: 14px;
    padding: 4px 10px;
    border-radius: 20px;
    font-weight: 600;
}

.online {
    background-color: #43b581;
    color: #fff;
}

.offline {
    background-color: #f04747;
    color: #fff;
}

.messages {
    flex: 1;
    overflow-y: auto;
    padding: 12px 16px;
    background: #2c2f33;
    display: flex;
    flex-direction: column;
    gap: 12px;
}

.messages::-webkit-scrollbar {
    width: 8px;
}

.messages::-webkit-scrollbar-thumb {
    background-color: #555;
    border-radius: 4px;
}

.message-card {
    background: #36393f;
    border-left: 4px solid #7289da;
    padding: 12px 16px;
    border-radius: 8px;
    transition: transform 0.1s;
}

.message-card:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
}

.message-header {
    display: flex;
    justify-content: space-between;
    margin-bottom: 8px;
}

.author {
    font-weight: 700;
    color: #fff;
}

.time {
    font-size: 12px;
    color: #b9bbbe;
}

.message-content div {
    font-size: 14px;
    margin-bottom: 2px;
}

.composer {
    display: flex;
    gap: 8px;
    padding: 12px 16px;
    background: #202225;
    border-top: 1px solid #444;
}

.composer input {
    flex: 1;
    padding: 10px 14px;
    border-radius: 20px;
    border: none;
    outline: none;
    background-color: #2c2f33;
    color: #fff;
}

.composer input::placeholder {
    color: #b9bbbe;
}

.composer button {
    background-color: #7289da;
    border: none;
    color: #fff;
    padding: 10px 16px;
    border-radius: 20px;
    cursor: pointer;
    transition: background 0.2s;
}

.composer button:hover:not(:disabled) {
    background-color: #5b6eae;
}

.composer button:disabled {
    opacity: 0.6;
    cursor: not-allowed;
}

.controls {
    padding: 12px 16px;
    display: flex;
    gap: 12px;
    align-items: center;
    background: #2c2f33;
    border-top: 1px solid #444;
}

.controls button {
    padding: 6px 12px;
    border-radius: 8px;
    border: none;
    cursor: pointer;
    font-size: 14px;
}

.controls .error {
    color: #f04747;
    font-size: 13px;
}
</style>