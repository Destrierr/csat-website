import axiosInstance from "../../data/interceptor/interceptor";

export async function loginService(username, password) {
  try {
    const response = await axiosInstance.post("/v1/login", {
      username,
      password,
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Login gagal" };
  }
}

export async function refreshTokenService() {
  try {
    const response = await axiosInstance.post("/v1/refresh-token/login");
    console.log("✅ REFRESH TOKEN RESPONSE:", response.data);

    // Simpan token baru
    if (response.data?.data?.access_token) {
      sessionStorage.setItem("token", response.data.data.access_token);
    }

    return response.data;
  } catch (error) {
    console.error("❌ REFRESH TOKEN ERROR:", error);
    throw error.response?.data || { message: "Gagal refresh token" };
  }
}

export async function logoutService() {
  try {
    const response = await axiosInstance.post("/v1/dashboard/logout", {});
    console.log("✅ LOGOUT RESPONSE:", response.data);
    return response.data;
  } catch (error) {
    console.error("❌ LOGOUT ERROR:", error);
    throw error.response?.data || { message: "Gagal logout" };
  }
}