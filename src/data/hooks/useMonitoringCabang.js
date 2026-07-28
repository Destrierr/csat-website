import { useState, useEffect, useCallback } from "react";
import { getMonitoringCabangService } from "../../services/superadmin/dashboard/dashboardSuperadmin";

export function useMonitoringCabang(filters) {
  return useQuery({
    queryKey: ["monitoringcabang", filters],
    queryFn: () => getMonitoringCabangService(filters),
    placeholderData: keepPreviousData, 
  });
}