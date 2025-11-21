// utils/exportCsv.js
export function exportCsv(filename, rows, headers) {
    if (!rows || rows.length === 0) {
        alert("沒有資料可匯出");
        return;
    }

    // 1. 表頭
    const csvRows = [];
    if (headers && headers.length > 0) {
        csvRows.push(headers.join(","));
    }

    // 2. 每筆資料
    rows.forEach(row => {
        csvRows.push(row.join(","));
    });

    // 3. 合併，加上 BOM
    const csvContent = "\uFEFF" + csvRows.join("\n");

    // 4. 下載
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}
