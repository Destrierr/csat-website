import axios from "axios";
import CryptoJS from "crypto-js";
import { refreshTokenService } from "../../services/auth/auth";

const API_URL = import.meta.env.VITE_API_URL;
const CLIENT_SECRET = import.meta.env.VITE_SECRET_KEY || "";

const axiosInstance = axios.create({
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

const isLoginEndpoint = (path) => path === "/v1/login";

axiosInstance.interceptors.request.use(
  (config) => {
    try {
      console.log("🚀 INTERCEPTOR:", config.url);

      const tokenRaw = sessionStorage.getItem("token") || "";
      const token = tokenRaw.replace("Bearer ", "").trim();

      const method = (config.method || "GET").toUpperCase();

      let endpoint = config.url || "";

      if (config.params && Object.keys(config.params).length) {
          const query = new URLSearchParams(config.params).toString();

          endpoint += endpoint.includes("?")
              ? `&${query}`
              : `?${query}`;
                }

      const timestamp = generateTimestamp();
      const isMultipart = config.data instanceof FormData;
      const isUrlEncoded = config.data instanceof URLSearchParams;

      if (isMultipart) {
        delete config.headers["Content-Type"];
      } else if (isUrlEncoded) {
        config.headers["Content-Type"] = "application/x-www-form-urlencoded";
      } else {
        config.headers["Content-Type"] = "application/json";
      }

      config.headers["X-DATABASE"] = "aichat";
      config.headers["X-TIMESTAMP"] = timestamp;

      if (isLoginEndpoint(endpoint)) {
        return config;
      }

      // if (token) {
      //   config.headers.Authorization = `Bearer ${token}`;
      // }

      if (token && !config.headers.Authorization) {
        config.headers.Authorization = `Bearer ${token}`;
      }

      if (!CLIENT_SECRET) {
        console.error("CLIENT_SECRET kosong!");
        return config;
      }

      let minifiedBody = "";

        if (!isMultipart) {
          try {
            if (isUrlEncoded) {
              minifiedBody = config.data.toString();
            } else if (method !== "GET" && config.data) {
              const parsed =
                typeof config.data === "string"
                  ? JSON.parse(config.data)
                  : config.data;

              minifiedBody = JSON.stringify(parsed);
            } else if (method === "GET" && config.forceBodyHash) {
              // backend mengharapkan SHA256("{}")
              minifiedBody = "{}";
            }
          } catch {
            minifiedBody = "";
          }
        }

      // Samakan dengan formula backend: hapus semua whitespace + lowercase
      minifiedBody = minifiedBody.replace(/\s+/g, "").toLowerCase();
      // minifiedBody = minifiedBody.replace(/\s+/g, "");
      
      const bodyHash = CryptoJS.SHA256(minifiedBody).toString(CryptoJS.enc.Hex);

      // const stringToSign = `${method}:${endpoint}:${bodyHash}:${timestamp}`;
      const pathname = config.url.split("?")[0];

      const stringToSign = `${method}:${pathname}:${bodyHash}:${timestamp}`;

      const signature = CryptoJS.HmacSHA512(
        stringToSign,
        CLIENT_SECRET
      ).toString(CryptoJS.enc.Hex);

      config.headers["X-SIGNATURE"] = signature;

      const url = new URL(endpoint, API_URL);

      console.log("========== REQUEST ==========");
      console.log("URL:", endpoint);
      console.log("METHOD:", method);
      console.log("BODY:", config.data);
      console.log("MINIFIED BODY:", minifiedBody);
      console.log("BODY HASH:", bodyHash);
      console.log("STRING TO SIGN:", stringToSign);
      console.log("AUTH:", config.headers.Authorization);
      console.log("SIGNATURE:", signature);
      console.log("PATHNAME :", url.pathname);
      console.log("SEARCH   :", url.search);
      console.log("DECODED  :", decodeURIComponent(url.search));
      console.log("ENDPOINT :", endpoint);
      console.log("CLIENT_SECRET =", CLIENT_SECRET);
      console.log("TYPE =", typeof CLIENT_SECRET);
      console.log("LENGTH =", CLIENT_SECRET.length);
      console.log("=============================");

      return config;
    } catch (err) {
      console.error("INTERCEPTOR ERROR:", err);
      return config;
    }
  },
  (error) => Promise.reject(error)
);

// ← Response interceptor
let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });

  failedQueue = [];
  isRefreshing = false;
};

axiosInstance.interceptors.response.use(
  (response) => {
    console.log("📥 [RESPONSE SUCCESS]:", response.config.url);
    return response;
  },
  async (error) => {
    const originalRequest = error.config;

    console.error("❌ [RESPONSE ERROR]");
    console.error("URL:", originalRequest?.url);
    console.error("STATUS:", error.response?.status);
    if (error.response?.data instanceof Blob) {
      const text = await error.response.data.text();
      console.error("BODY:", text);
    } else {
      console.error("BODY:", error.response?.data);
    }

    if (!error.response) {
      return Promise.reject(error);
    }

    const status = error.response.status;

    const message =
      error.response.data?.message ||
      error.response.data?.msg ||
      error.response.data?.error ||
      "";

    const isRefreshTokenEndpoint =
      originalRequest.url?.includes("/v1/refresh-token");

    const isLoginEndpoint =
      originalRequest.url?.includes("/v1/login");

    const isTokenExpired =
      typeof message === "string" &&
      message.toLowerCase().includes("expired");

    if (
      status === 401 &&
      isTokenExpired &&
      !isRefreshTokenEndpoint &&
      !isLoginEndpoint &&
      !originalRequest._retry
    ) {
      if (isRefreshing) {
        console.log("⏳ Refresh sedang berjalan, request dimasukkan ke queue");

        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            return axiosInstance(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      isRefreshing = true;
      originalRequest._retry = true;

      try {
        console.warn("🔄 Access token expired, refresh token...");

        await refreshTokenService();

        const newToken = sessionStorage.getItem("token");

        originalRequest.headers.Authorization = `Bearer ${newToken}`;

        processQueue(null, newToken);

        return axiosInstance(originalRequest);
      } catch (refreshError) {
        console.error("❌ Refresh token gagal");

        processQueue(refreshError, null);

        localStorage.clear();
        sessionStorage.clear();

        window.location.href = "/";

        return Promise.reject(refreshError);
      }
    }

    if (status === 401) {
      console.warn("⚠️ 401 BUKAN token expired");
      console.warn("Response:", error.response.data);
      

      return Promise.reject(error);
    }

    return Promise.reject(error);
  }
);
export default axiosInstance;