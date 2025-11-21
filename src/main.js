import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { useSessionStore } from "@/stores/sessionStore"

import App from './App.vue'
import router from './router'

// 引用全域 CSS
import './assets/global.css'
// Bootstrap
import 'bootstrap/dist/css/bootstrap.min.css'
import * as bootstrap from 'bootstrap'
window.bootstrap = bootstrap
// SweetAlert2
import Swal from 'sweetalert2'
window.Swal = Swal
// Font Awesome
import '@fortawesome/fontawesome-free/css/all.min.css'
// Animate.css
import 'animate.css'
// 通知吐司
import Toast from 'vue-toastification'
import 'vue-toastification/dist/index.css'

const app = createApp(App)

app.use(createPinia())
app.use(router)

const session = useSessionStore()
session.restore()

// Toast 設定
app.use(Toast, {
  position: "bottom-left",
  timeout: 2000,
  closeOnClick: true,
  pauseOnHover: true,
  draggable: true,
  showCloseButtonOnHover: false,
  hideProgressBar: false,
  closeButton: "button",
  icon: true,
  containerClassName: "my-container-class",
  toastClassName: "my-global-toast-class"
})

app.mount('#app')
