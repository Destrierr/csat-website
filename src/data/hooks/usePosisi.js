import { useState, useEffect, useCallback } from "react";
import { getPosisiService } from "../../services/superadmin/posisi/crudPosisi";

export function usePosisi(filters) {
  return useQuery({
    queryKey: ["posisi", filters],
    queryFn: () => getPosisiService(filters),
    placeholderData: keepPreviousData, 
  });
}