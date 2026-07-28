import { useState, useEffect, useCallback } from "react";
import { getKategoriPremiseService, getSubKategoriPremiseService } from "../../services/superadmin/pertanyaan/crudKategoriPremise";

export function useKategoriPremise(filters) {
  return useQuery({
    queryKey: ["kategoriPremise", filters],
    queryFn: () => getKategoriPremiseService(filters),
    placeholderData: keepPreviousData, 
  });
}

export function useSubKategoriPremise(filters) {
  return useQuery({
    queryKey: ["subKategoriPremise", filters],
    queryFn: () => getSubKategoriPremiseService(filters),
    placeholderData: keepPreviousData, 
  });
}