<template>
  <div class="checkout-container">
    <div class="checkout-card">
      <!-- 📋 訂單摘要 -->
      <div class="order-summary">
        <h2>📋 訂單摘要</h2>
        <div class="order-details">
          <div class="amount-row">
            <span>訂單金額</span>
            <span>NT$ {{ orderAmount.toLocaleString() }}</span>
          </div>
          
          <!-- 🎯 點數折抵區塊 -->
          <div v-if="isLoggedIn" class="points-section">
            <h3>💰 點數折抵</h3>
            
            <!-- 用戶點數資訊 -->
            <div class="user-points-info">
              <span>目前點數：{{ userPoints }} 點</span>
              <span class="exchange-rate">1點 = 1元</span>
            </div>
            
            <!-- 點數使用滑桿 -->
            <div class="points-slider">
              <label>使用點數：{{ pointsToUse }} 點</label>
              <input
                type="range"
                v-model="pointsToUse"
                :min="0"
                :max="maxUsablePoints"
                @input="calculateDiscount"
                class="slider"
              />
              <div class="slider-labels">
                <span>0</span>
                <span>最多 {{ maxUsablePoints }} 點</span>
              </div>
            </div>
            
            <!-- 折抵預覽 -->
            <div v-if="discountPreview && pointsToUse > 0" class="discount-preview">
              <div class="discount-row">
                <span>點數折抵</span>
                <span class="discount-amount">- NT$ {{ discountPreview.discountAmount }}</span>
              </div>
              <div class="earn-preview">
                <small>💡 實付金額將獲得 {{ discountPreview.newEarnPoints }} 點</small>
              </div>
            </div>
          </div>
          
          <!-- 💳 最終金額 -->
          <div class="final-amount">
            <div class="amount-row total">
              <span>實付金額</span>
              <span>NT$ {{ finalAmount.toLocaleString() }}</span>
            </div>
          </div>
        </div>
      </div>
      
      <!-- 🎮 操作按鈕 -->
      <div class="checkout-actions">
        <button 
          @click="proceedToPayment" 
          :disabled="loading"
          class="pay-button"
        >
          {{ loading ? '處理中...' : `付款 NT$ ${finalAmount.toLocaleString()}` }}
        </button>
        
        <button @click="goBack" class="back-button">
          返回
        </button>
      </div>
      
      <!-- 📱 點數說明 -->
      <div v-if="isLoggedIn" class="points-info">
        <h4>🎁 點數規則</h4>
        <ul>
          <li>每消費 10 元獲得 1 點</li>
          <li>1 點可折抵 1 元</li>
          <li>點數有效期 12 個月</li>
          <li>使用點數後仍可累積新點數</li>
        </ul>
      </div>
      
      <!-- Guest 用戶提示 -->
      <div v-else class="guest-notice">
        <p>💡 登入會員即可使用點數折抵並累積點數！</p>
        <button @click="goToLogin" class="login-button">
          立即登入
        </button>
      </div>
    </div>
  </div>
</template>

<script>
import axios from 'axios'

export default {
  name: 'CheckoutWithPoints',
  
  data() {
    return {
      // 基本資料
      orderGroupId: null,
      orderAmount: 1000, // 從 props 或路由參數取得
      userId: null,
      
      // 點數相關
      userPoints: 0,
      maxUsablePoints: 0,
      pointsToUse: 0,
      discountPreview: null,
      
      // 狀態
      loading: false,
      isLoggedIn: false
    }
  },
  
  computed: {
    finalAmount() {
      const discount = this.discountPreview?.discountAmount || 0
      return this.orderAmount - discount
    }
  },
  
  async mounted() {
    await this.initializeData()
    if (this.isLoggedIn) {
      await this.loadUserPointInfo()
    }
  },
  
  methods: {
    /**
     * 🚀 初始化資料
     */
    async initializeData() {
      // 從路由參數或全域狀態取得
      this.orderGroupId = this.$route.params.orderGroupId
      this.orderAmount = parseInt(this.$route.params.amount) || 1000
      
      // 檢查登入狀態
      this.userId = this.getCurrentUserId() // 你的認證邏輯
      this.isLoggedIn = !!this.userId
    },
    
    /**
     * 📊 載入用戶點數資訊
     */
    async loadUserPointInfo() {
      try {
        const response = await axios.get(
          `/api/points/checkout-info/${this.userId}`,
          { params: { orderAmount: this.orderAmount } }
        )
        
        this.userPoints = response.data.currentBalance
        this.maxUsablePoints = response.data.maxUsablePoints
        
      } catch (error) {
        console.error('載入點數資訊失敗:', error)
        this.$toast.error('載入點數資訊失敗')
      }
    },
    
    /**
     * 🧮 計算折抵預覽
     */
    async calculateDiscount() {
      if (!this.isLoggedIn || this.pointsToUse <= 0) {
        this.discountPreview = null
        return
      }
      
      try {
        const response = await axios.post('/api/points/preview-discount', {
          userId: this.userId,
          pointsToUse: parseInt(this.pointsToUse),
          orderAmount: this.orderAmount
        })
        
        if (response.data.success) {
          this.discountPreview = response.data.calculation
        } else {
          this.$toast.error(response.data.message)
        }
        
      } catch (error) {
        console.error('計算折抵失敗:', error)
        this.$toast.error('計算折抵失敗')
      }
    },
    
    /**
     * 💳 前往付款
     */
    async proceedToPayment() {
      this.loading = true
      
      try {
        // 建立付款請求
        const paymentRequest = {
          orderGroupId: this.orderGroupId,
          payerUserId: this.userId,
          pointsToUse: this.pointsToUse,
          returnURL: window.location.origin + '/payment-result'
        }
        
        const response = await axios.post('/api/payment/create', paymentRequest)
        
        if (response.data) {
          // 顯示付款確認
          const confirmed = await this.showPaymentConfirmation(response.data)
          
          if (confirmed) {
            // 提交到綠界
            this.submitToEcpay(response.data)
          }
        }
        
      } catch (error) {
        console.error('建立付款失敗:', error)
        this.$toast.error('建立付款失敗: ' + error.response?.data?.message || error.message)
      } finally {
        this.loading = false
      }
    },
    
    /**
     * 💡 顯示付款確認對話框
     */
    async showPaymentConfirmation(paymentData) {
      const message = paymentData.isUsingPoints() 
        ? `確認付款資訊：\n\n${paymentData.getPaymentSummary()}`
        : `確認付款 NT$ ${paymentData.totalAmount}？`
      
      return confirm(message)
    },
    
    /**
     * 🌐 提交到綠界
     */
    submitToEcpay(paymentData) {
      // 建立動態表單提交到綠界
      const form = document.createElement('form')
      form.method = 'POST'
      form.action = paymentData.action
      
      // 添加所有表單參數
      Object.entries(paymentData.formData).forEach(([key, value]) => {
        const input = document.createElement('input')
        input.type = 'hidden'
        input.name = key
        input.value = value
        form.appendChild(input)
      })
      
      document.body.appendChild(form)
      form.submit()
    },
    
    /**
     * 🔄 返回上一頁
     */
    goBack() {
      this.$router.go(-1)
    },
    
    /**
     * 🔐 前往登入
     */
    goToLogin() {
      this.$router.push('/login')
    },
    
    /**
     * 👤 取得當前用戶ID (需要根據你的認證系統調整)
     */
    getCurrentUserId() {
      // 這裡需要根據你的認證系統來實作
      // 例如從 localStorage、Vuex store、或 cookies 取得
      return localStorage.getItem('userId') || null
    }
  }
}
</script>

<style scoped>
.checkout-container {
  max-width: 600px;
  margin: 0 auto;
  padding: 20px;
}

.checkout-card {
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  padding: 24px;
}

.order-summary h2 {
  color: #333;
  margin-bottom: 20px;
  font-size: 24px;
}

.amount-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid #eee;
}

.amount-row.total {
  font-weight: bold;
  font-size: 18px;
  color: #e91e63;
  border-bottom: 2px solid #e91e63;
}

/* 🎯 點數相關樣式 */
.points-section {
  margin: 24px 0;
  padding: 20px;
  background: #f8f9fa;
  border-radius: 8px;
  border-left: 4px solid #4caf50;
}

.points-section h3 {
  margin: 0 0 16px 0;
  color: #4caf50;
}

.user-points-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  font-size: 14px;
}

.exchange-rate {
  color: #666;
  font-size: 12px;
}

.points-slider {
  margin: 16px 0;
}

.points-slider label {
  display: block;
  margin-bottom: 8px;
  font-weight: bold;
  color: #333;
}

.slider {
  width: 100%;
  height: 6px;
  border-radius: 3px;
  background: #ddd;
  outline: none;
  opacity: 0.7;
  transition: opacity 0.2s;
}

.slider:hover {
  opacity: 1;
}

.slider::-webkit-slider-thumb {
  appearance: none;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: #4caf50;
  cursor: pointer;
}

.slider-labels {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: #666;
  margin-top: 4px;
}

.discount-preview {
  margin-top: 16px;
  padding: 12px;
  background: white;
  border-radius: 6px;
  border: 1px solid #4caf50;
}

.discount-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.discount-amount {
  color: #4caf50;
  font-weight: bold;
}

.earn-preview {
  margin-top: 8px;
  color: #666;
  font-size: 12px;
}

/* 💳 最終金額區塊 */
.final-amount {
  margin-top: 20px;
  padding-top: 16px;
  border-top: 2px solid #eee;
}

/* 🎮 操作按鈕 */
.checkout-actions {
  margin-top: 24px;
  display: flex;
  gap: 12px;
}

.pay-button {
  flex: 1;
  background: linear-gradient(135deg, #e91e63, #f44336);
  color: white;
  border: none;
  padding: 16px 24px;
  border-radius: 8px;
  font-size: 16px;
  font-weight: bold;
  cursor: pointer;
  transition: all 0.3s ease;
}

.pay-button:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(233, 30, 99, 0.3);
}

.pay-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  transform: none;
}

.back-button {
  background: #f5f5f5;
  color: #666;
  border: 1px solid #ddd;
  padding: 16px 24px;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.back-button:hover {
  background: #e9e9e9;
}

/* 📱 點數說明 */
.points-info {
  margin-top: 24px;
  padding: 16px;
  background: #e8f5e8;
  border-radius: 8px;
}

.points-info h4 {
  margin: 0 0 12px 0;
  color: #4caf50;
}

.points-info ul {
  margin: 0;
  padding-left: 20px;
  color: #666;
}

.points-info li {
  margin-bottom: 4px;
  font-size: 14px;
}

/* Guest 用戶提示 */
.guest-notice {
  margin-top: 24px;
  padding: 16px;
  background: #fff3cd;
  border: 1px solid #ffeaa7;
  border-radius: 8px;
  text-align: center;
}

.guest-notice p {
  margin: 0 0 12px 0;
  color: #856404;
}

.login-button {
  background: #007bff;
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
}

.login-button:hover {
  background: #0056b3;
}

/* 響應式設計 */
@media (max-width: 768px) {
  .checkout-container {
    padding: 12px;
  }
  
  .checkout-card {
    padding: 16px;
  }
  
  .checkout-actions {
    flex-direction: column;
  }
  
  .points-slider {
    margin: 12px 0;
  }
}
</style>