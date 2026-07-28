import { useState, useEffect, useCallback } from "react";
import { getPegawaiCabangService } from "../services/pegawaiCabangService";

export function usePegawaiCabang(filters) {
  return useQuery({
    queryKey: ["pegawaiCabang", filters],
    queryFn: () => getPegawaiCabangService(filters),
    placeholderData: keepPreviousData, 
  });
}