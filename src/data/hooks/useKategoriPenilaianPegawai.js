import { useState, useEffect, useCallback } from "react";
import { getKategoriPenilaianPegawaiService } from "../../services/superadmin/pertanyaan/crudKategoriPenilaianPegawai";

export function useKategoriPenilaianPegawai(filters) {
  return useQuery({
    queryKey: ["kategoriPenilaianPegawai", filters],
    queryFn: () => getSubKategoriPenilaianPegawaiService(filters),
    placeholderData: keepPreviousData, 
  });
}
