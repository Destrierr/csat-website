import axios from "axios";
import CryptoJS from "crypto-js";

const API_URL = import.meta.env.VITE_API_URL;
const CLIENT_SECRET = import.meta.env.VITE_SECRET_KEY || "";

// Instance terpisah, TANPA interceptor axiosInstance utama.
// Endpoint refresh token butuh refresh_token sebagai Bearer (bukan access_token),
// jadi tidak boleh lewat axiosInstance biasa yang otomatis menempel access_token lama.
const refreshAxios = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

const generateTimestamp = () => {
  const now = new Date();
  return new Date(now.getTime() + 7 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 19) + "+07:00";
};

export async function refreshTokenService() {
  const refreshToken = sessionStorage.getItem("refresh_token");

  if (!refreshToken) {
    throw { message: "Refresh token tidak ditemukan" };
  }

  const endpoint = "/v1/refresh-token/login";
  const method = "POST";
  const timestamp = generateTimestamp();
  const body = {};

  // Formula signature sesuai backend: tanpa token, SHA256, body lowercase+no-whitespace
  const minifiedBody = JSON.stringify(body).replace(/\s+/g, "").toLowerCase();
  const bodyHash = CryptoJS.SHA256(minifiedBody).toString(CryptoJS.enc.Hex);
  const stringToSign = `${method}:${endpoint}:${bodyHash}:${timestamp}`;
  const signature = CryptoJS.HmacSHA512(stringToSign, CLIENT_SECRET).toString(CryptoJS.enc.Hex);

  try {
    const response = await refreshAxios.post(endpoint, body, {
      headers: {
        Authorization: `Bearer ${refreshToken}`,
        "X-TIMESTAMP": timestamp,
        "X-SIGNATURE": signature,
        "X-DATABASE": "aichat",
      },
    });

    console.log("✅ REFRESH TOKEN RESPONSE:", response.data);

    const newAccessToken = response.data?.data?.access_token;
    const newRefreshToken = response.data?.data?.refresh_token;

    if (!newAccessToken) {
      throw { message: "access_token tidak ditemukan pada response refresh" };
    }

    sessionStorage.setItem("token", newAccessToken);
    if (newRefreshToken) {
      sessionStorage.setItem("refresh_token", newRefreshToken);
    }

    return response.data;
  } catch (error) {
    console.error("❌ REFRESH TOKEN ERROR:", error);
    throw error.response?.data || { message: "Gagal refresh token" };
  }
}