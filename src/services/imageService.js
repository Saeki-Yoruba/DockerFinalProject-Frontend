import api from "@/plugins/axios";

export async function uploadImage(file) {
  const formData = new FormData();
  formData.append("file", file);

  const res = await api.post("/images/upload", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });

  if (res.data.error) {
    throw new Error(res.data.error);
  }
  return res.data.url; // 回傳後端取得的 ImageBB URL
}
