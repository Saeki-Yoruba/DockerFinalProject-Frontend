import Swal from "sweetalert2";
import "sweetalert2/dist/sweetalert2.min.css";

/**
 * 深色主題 SweetAlert
 */
export const DarkSwal = Swal.mixin({
    customClass: { popup: "dark-swal" },
    background: "#1e293b", // bg-slate-800
    color: "#f1f5f9",      // text-slate-100
    confirmButtonColor: "#3b82f6", // 藍色
    cancelButtonColor: "#ef4444",  // 紅色
});

/**
 * 淺色主題 SweetAlert
 */
export const LightSwal = Swal.mixin({
    background: "#fff",
    color: "#111",
    confirmButtonColor: "#2563eb", // 藍色
    cancelButtonColor: "#dc2626",  // 紅色
});