import { useQuery } from "@tanstack/react-query";
import { getProfileService } from "../../services/me/getProfile";

export function useProfile() {
  return useQuery({
    queryKey: ["profile"],
    queryFn: getProfileService,
    staleTime: 5 * 60 * 1000, // profil jarang berubah, cache lebih lama (5 menit)
  });
}