import axiosInstance from "../../../data/interceptor/interceptor";

export async function createKategoriPenilaianPegawaiService({ name }) {
  try {
    const response = await axiosInstance.post("/v1/dashboard/createsubcategorypetugas", {
      name,
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Gagal membuat kategori penilaian" };
  }
}

export async function getKategoriPenilaianPegawaiService({
  limit = 10,
  offset =  1,
  name = "",
  status = "",
} = {}) {
  try {
    const response = await axiosInstance.post("/v1/dashboard/getsubcategorypetugas", {
      limit,
      offset,
      name,
      status,
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Gagal mengambil data kategori penilaian" };
  }
}

export async function updateKategoriPenilaianPegawaiService({
  id,
  name,
  status,
}) {
  try {
    const response = await axiosInstance.put("/v1/dashboard/updatesubcategorypetugas", {
      id,
      name,
      status,
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Gagal memperbarui data kategori penilaian" };
  }
}

export async function deleteKategoriPenilaianPegawaiService(id) {
  try {
    const response = await axiosInstance.delete("/v1/dashboard/deletesubcategory", {
      data: { id },
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Gagal menghapus data kategori penilaian" };
  }
}