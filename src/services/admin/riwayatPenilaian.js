import axiosInstance from "../../data/interceptor/interceptor";

export async function getRiwayatPenilaianService({
  limit = 10,
  offset = 1,
} = {}) {
  try {
    const response = await axiosInstance.post("/v1/dashboardadmin/getsurveyhistory", {
      limit,
      offset,
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Gagal mengambil data riwayat penilaian" };
  }
}