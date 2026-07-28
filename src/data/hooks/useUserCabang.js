import { useState, useEffect, useCallback } from "react";
import { getUserCabangService } from "../../services/superadmin/user/crudUserAdmin";

export function useUserCabang(filters) {
  return useQuery({
    queryKey: ["userCabang", filters],
    queryFn: () => getUserCabangService(filters),
    placeholderData: keepPreviousData, 
  });
}