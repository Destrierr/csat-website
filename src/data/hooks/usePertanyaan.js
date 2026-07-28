import { useState, useEffect, useCallback } from "react";
import { getPertanyaanService } from "../../services/superadmin/pertanyaan/crudPertanyaan";

export function usePertanyaan(filters) {
  return useQuery({
    queryKey: ["pertanyaan", filters],
    queryFn: () => getPertanyaanService(filters),
    placeholderData: keepPreviousData, 
  });
}