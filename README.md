# 🍽️ 餐廳線上點餐與 POS 系統

本專案是一個 **多人群組點餐系統**，搭配 **商家後台 (POS)** 管理，支援 **會員 / 匿名登入**、**群組共用購物車**、**桌位管理**、**預約**、**付款** 等功能。  
使用者可透過掃描 QR Code 進入菜單頁，選擇匿名或登入會員後即可點餐；商家後台則提供訂單、桌位、員工與商品管理。

---

## ✨ 功能特點

### 前台 (顧客端)
- 支援 **群組點餐**（同桌共用購物車、一次結帳）
- **匿名點餐**：輸入暱稱即可使用
- **會員登入**：支援帳號密碼、Google、LINE 快速登入
- 菜單瀏覽、加點、備註
- 結帳後統一付款，發票歸屬於付款會員

### 後台 (商家端 POS)
- 桌位管理：開桌 / 結帳 / 清潔狀態切換
- 預約管理：新增、修改、報到、完成、未到、取消
- 商品管理：新增 / 編輯 / 圖片上傳 (Base64)
- 員工管理：新增 / 編輯 / 角色分工 (收銀、內場、外場)
- 訂單管理：桌位綁定、出餐狀態、收款、強制修改狀態
- 報表（未來可擴充）

---

## 🏗️ 系統架構 (Mermaid)

graph TD
  A[Frontend: Vue 3 + Vite]

  A --> B[顧客端Menu / Cart / SessionChooser]
  B --> B1[支援 QR Code 掃描groupId → 群組訂單]

  A --> C[商家端<br/>Merchant POS]
  C --> C1[桌位管理]
  C --> C2[預約管理]
  C --> C3[商品 / 員工管理]
  C --> C4[訂單與收款]

  D[Backend: Spring Boot + JPA<br/>Hibernate + MS SQL Server]

  D --> D1[User / Role / Permission (RBAC)]
  D --> D2[Order / OrderGroup / OrderItem / Payment]
  D --> D3[Store / Table / Reservation / Staff]
  D --> D4[OAuth2 Login<br/>Google / LINE]

---
## ⚙️ 使用技術
前端
Vue 3 + Vite

Vue Router / Pinia

Bootstrap 5

SweetAlert2 / Toastification

vue-datepicker-next (日期選擇器)

Base64 圖片上傳裁切（頭像 / 商品）

---
## 後端
Java 17 + Spring Boot 3

Spring Security (JWT / OAuth2)

JPA / Hibernate

Log4j2 (AOP 紀錄)

Swagger (API 文件)

---
## 資料庫
Microsoft SQL Server / MariaDB

JPA 自動生成 Schema

Redis (規劃中：暫存 OTP / 匿名使用者)

---
## 🗄️ 資料表設計重點
order_groups
每桌建立一個 groupId

多筆訂單 (orders) 綁定同一 groupId

orders
user_id (會員) 或 customer_name (匿名顧客)

布林狀態：是否已付款

關聯 order_items

users
支援帳號密碼 / Google / LINE

手機、生日輸入後不可修改

---
## 角色權限 (RBAC)
users → roles → permissions

商家端分層角色：店長、收銀、內場、外場

---
## 🚀 安裝與執行
前端
bash
複製程式碼
cd frontend
npm install
npm run dev
後端
bash
複製程式碼
cd backend
./mvnw spring-boot:run
瀏覽
顧客端菜單：http://localhost:5173/menu?groupId=G123456

商家端後台：http://localhost:5173/merchant

---
## 📸 Demo 截圖

---
## 👨‍💻 作者
全端開發

前端：Vue 3 + Vite

後端：Spring Boot + JPA/Hibernate

資料庫：MS SQL Server
