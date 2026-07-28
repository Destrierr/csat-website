import { useState, useEffect, useCallback } from "react";
import { getCabangService } from "../../services/superadmin/cabang/crudCabang";

export function useBranches(filters) {
  return useQuery({
    queryKey: ["branches", filters],
    queryFn: () => getBranchService(filters),
    placeholderData: keepPreviousData, 
  });
}