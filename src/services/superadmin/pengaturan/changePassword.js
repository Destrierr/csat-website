import axiosInstance from "../../../data/interceptor/interceptor";

export async function changePasswordService({
  id,
  password,
  confirmpassword,
}) {
  try {
    const response = await axiosInstance.put("/v1/dashboard/changepassword", {
      id,
      password,
      confirmpassword,
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Gagal mengubah password" };
  }
}