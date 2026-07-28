// Dummy data pegawai per kategori layanan - nanti diganti hasil fetch dari API
// sesuai layanan (cs/teller/satpam) yang dipilih di halaman Pilih Layanan.

import cs1 from "../../assets/img/cs1.png";
import cs2 from "../../assets/img/cs2.png";
import cs3 from "../../assets/img/cs3.png";
import teller1 from "../../assets/img/teller1.png";
import teller2 from "../../assets/img/teller2.png";
import teller3 from "../../assets/img/teller3.png";
import satpam1 from "../../assets/img/satpam1.png";
import satpam2 from "../../assets/img/satpam2.png";
import satpam3 from "../../assets/img/satpam3.png";

export const csEmployees = [
  { id: "cs-1", name: "Dewi Kusuma", position: "Customer Service 1", photo: cs1 },
  { id: "cs-2", name: "Citra Lestari", position: "Customer Service 2", photo: cs2 },
  { id: "cs-3", name: "Rendra Wijaya", position: "Customer Service 3", photo: cs3 },
];

export const tellerEmployees = [
  { id: "teller-1", name: "Bagus Prakoso", position: "Teller 1", photo: teller1 },
  { id: "teller-2", name: "Anisa Putri", position: "Teller 2", photo: teller2 },
  { id: "teller-3", name: "Sari Wulandari", position: "Teller 3", photo: teller3 },
];

export const satpamEmployees = [
  { id: "satpam-1", name: "Joko Susanto", position: "Satpam 1", photo: satpam1 },
  { id: "satpam-2", name: "Agus Setiawan", position: "Satpam 2", photo: satpam2 },
  { id: "satpam-3", name: "M Bagas Perkasa", position: "Satpam 3", photo: satpam3 },
];

// Map kategori -> daftar pegawai, supaya PilihPetugasPage bisa gabungkan
// pegawai dari semua kategori yang dipilih user di halaman sebelumnya.
export const employeesByCategory = {
  cs: csEmployees,
  teller: tellerEmployees,
  satpam: satpamEmployees,
};

// Semua pegawai digabung jadi satu, untuk fallback kalau selectedCategories kosong
export const allEmployees = [...csEmployees, ...tellerEmployees, ...satpamEmployees];