import { useState, useEffect, useCallback } from "react";
import { getRoleService } from "../../services/superadmin/role/crudRole";

export function useRoles(filters) {
  return useQuery({
    queryKey: ["roles", filters],
    queryFn: () => getRoleService(filters),
    placeholderData: keepPreviousData, 
  });
}