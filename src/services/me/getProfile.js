import axiosInstance from "../../data/interceptor/interceptor";

export async function getProfileService() {
  try {
    const response = await axiosInstance.get("/v1/dashboard/getprofile", {
      data: {}, 
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Gagal mengambil data profil" };
  }
}

