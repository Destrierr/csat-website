import { useQuery } from "@tanstack/react-query";
import axiosInstance from "../services/axiosInstance"; // sesuaikan path

export function usePhotoUser(photoprofile) {
  return useQuery({
    queryKey: ["photoUser", photoprofile],
    queryFn: async () => {
      const response = await axiosInstance.get("/v1/dashboard/getphotouser", {
        params: { path: photoprofile },
        responseType: "blob", // penting: response berupa file gambar, bukan JSON
      });
      return URL.createObjectURL(response.data);
    },
    enabled: !!photoprofile, // hanya fetch kalau photoprofile ada isinya
    staleTime: 10 * 60 * 1000, // cache 10 menit, foto jarang berubah
  });
}