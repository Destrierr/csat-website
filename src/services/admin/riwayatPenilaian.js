import axiosInstance from "../../data/interceptor/interceptor";

export async function getRiwayatPenilaianService({
  search = "",
  period = "",
  limit = 10,
  offset = 1,
} = {}) {
  try {
    const response = await axiosInstance.post("/v1/dashboardadmin/getsurveyhistory", {
      search,
      period,
      limit,
      offset,
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Gagal mengambil data riwayat penilaian" };
  }
}

export async function getDetailRiwayatPenilaianService({
  id,
  limit = 10,
  offset = 1,
} = {}) {
  try {
    const response = await axiosInstance.post("/v1/dashboardadmin/getsurveydetail", {
      id,
      limit,
      offset,
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Gagal mengambil data detail riwayat penilaian" };
  }
}