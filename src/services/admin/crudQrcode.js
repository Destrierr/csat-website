import axiosInstance from "../../data/interceptor/interceptor";

export async function getQrCodeService({ limit = 10, offset =  1, branchname = "", status = "" } = {}) {
  try {
    const response = await axiosInstance.post("/v1/dashboard/getqrcode", {
      limit,
      offset,
      branchname,
      status,
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Gagal mengambil data QR code" };
  }
}

export async function createQrCodeService() {
  try {
    const response = await axiosInstance.post("/v1/dashboard/createqrcode", {});
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Gagal membuat QR code" };
  }
}

export async function getImageBarcodeService(path) {
  try {
    const response = await axiosInstance.get(
      `/v1/dashboard/getimagebarcode?path=${path}`,
      {
        data: {},
        forceBodyHash: true,
        responseType: "blob",
      }
    );

    // Paksa MIME type jadi image/png, karena header Content-Type dari server
    // mungkin tidak sesuai meski isi file-nya valid PNG
    const imageBlob = new Blob([response.data], { type: "image/png" });
    const imageUrl = URL.createObjectURL(imageBlob);
    return imageUrl;
  } catch (error) {
    if (error.response?.data instanceof Blob) {
      try {
        const text = await error.response.data.text();
        const parsed = JSON.parse(text);
        throw parsed;
      } catch {
        throw { message: "Gagal mengambil gambar QR code" };
      }
    }
    throw error.response?.data || { message: "Gagal mengambil gambar QR code" };
  }
}

export async function updateQrcodeService({
  id,
  status,
}) {
  try {
    const response = await axiosInstance.put("/v1/dashboard/updateqrcode", {
      id,
      status,
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Gagal memperbarui QR" };
  }
}
