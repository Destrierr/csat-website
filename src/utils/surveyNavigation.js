import { PETUGAS_IDS } from "../data/dummy/surveyCategories";

export function navigateToQueueFront(navigate, branchCode, queue) {
  const next = queue[0];

  if (!next) {
    navigate(`/sapa/${branchCode}/penutup`);
    return;
  }

  if (next === "fasilitas") {
    navigate(`/sapa/${branchCode}/pilih-fasilitas`);
  } else {
    // Selain "fasilitas", satu-satunya kemungkinan lain adalah UUID posisi petugas
    navigate(`/sapa/${branchCode}/pilih-petugas`);
  }
}