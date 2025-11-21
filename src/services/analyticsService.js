import api from "@/plugins/axios";

/**
 * 查詢每日營收報表
 * - 僅支援日期區間查詢 (mode 固定為 "range")
 * - 回傳內容包含每天的營收金額、訂單數、平均訂單金額
 *
 * @param {Object} filters - 查詢條件
 * @param {string} filters.startDate - 起始日期 (yyyy-MM-dd)，例如 "2025-09-01"
 * @param {string} filters.endDate - 結束日期 (yyyy-MM-dd)，例如 "2025-09-23"
 * @param {number} [filters.page=0] - 分頁頁碼 (預設 0)
 * @param {number} [filters.size=10] - 每頁筆數 (預設 10)
 * @param {string} [filters.sortBy="orderDate"] - 排序欄位 (預設 "orderDate")
 * @param {"ASC"|"DESC"} [filters.sortOrder="DESC"] - 排序方向 (預設 DESC)
 * @returns {Promise<Page<DailySalesResponse>>} 每日營收報表 (分頁資料)
 */
export async function fetchDailySalesReport(filters) {
  const body = {
    mode: "range",
    ...filters,
  };
  const res = await api.post("/daily-sales/search", body);
  return res.data;
}

/**
 * 查詢商品銷售報表
 * - 傳入查詢條件 (filters) 後端會依條件篩選並統計
 * - 回傳內容通常包含商品名稱、銷售數量、銷售金額
 *
 * @param {Object} filters - 查詢條件
 * @param {string} [filters.startDate] - 起始日期 (yyyy-MM-dd)
 * @param {string} [filters.endDate] - 結束日期 (yyyy-MM-dd)
 * @param {number} [filters.categoryId] - 商品分類 ID
 * @returns {Promise<Array<ProductSaleResponse>>} 商品銷售統計資料
 */
export async function fetchProductReport(filters) {
  const res = await api.post("/analytics/product/search", filters);
  return res.data;
}

/**
 * 查詢群組訂單報表
 * - 可依日期 / 月份 / 年份取得群組訂單的統計資料
 * - 不傳參數時，預設查「昨天」
 *
 * @param {Object} [params] - 查詢參數
 * @param {string} [params.date] - 指定日期 (yyyy-MM-dd)，例如 2025-09-21
 * @param {string} [params.month] - 指定月份 (yyyy-MM)，例如 2025-09
 * @param {number} [params.year] - 指定年份 (yyyy)，例如 2025
 * @returns {Promise<GroupOrderReportDto>} 群組訂單統計資料
 */
export async function fetchGroupOrdersReport(params = {}) {
  const res = await api.get("/analytics/group-orders", { params });
  return res.data;
}

/**
 * 查詢營收趨勢
 * - mode=date → 近 7 天
 * - mode=month → 近 6 個月
 * - mode=year → 近 5 年
 *
 * @param {Object} params - 查詢參數
 * @param {"date"|"month"|"year"} params.mode - 趨勢模式
 * @param {string} params.base - 基準日期/月/年
 *   - 當 mode=date → yyyy-MM-dd，例如 "2025-09-21"
 *   - 當 mode=month → yyyy-MM，例如 "2025-09"
 *   - 當 mode=year → yyyy，例如 "2025"
 * @returns {Promise<RevenueTrendResponse>} 營收趨勢資料
 */
export async function fetchRevenueTrend(params) {
  const res = await api.get("/analytics/group-orders/revenue-trend", {
    params,
  });
  return res.data;
}
