import csIcon from "../../assets/icons/nasabah/headset.svg";
import tellerIcon from "../../assets/icons/nasabah/banknotes.svg";
import satpamIcon from "../../assets/icons/nasabah/shield.svg";
import fasilitasIcon from "../../assets/icons/nasabah/building.svg";

// Kategori yang mengarah ke halaman "Pilih Petugas" (selalu wajib dinilai,
// tidak ada opsi skip begitu masuk ke alur penilaian petugas)
export const PETUGAS_IDS = ["cs", "teller", "satpam"];

// ID kategori yang bisa dilewati/skip oleh user (saat ini hanya Fasilitas)
export const SKIPPABLE_IDS = ["fasilitas"];

export const categories = [
  {
    id: "cs",
    icon: csIcon,
    title: "Customer Service",
    description: "Nilai pelayanan Customer Service yang telah melayani Anda.",
    color: "blue",
    route: "/sapa/pilih-petugas",
  },
  {
    id: "teller",
    icon: tellerIcon,
    title: "Teller",
    description: "Nilai pelayanan Teller selama proses transaksi Anda.",
    color: "green",
    route: "/sapa/pilih-petugas",
  },
  {
    id: "satpam",
    icon: satpamIcon,
    title: "Satpam",
    description: "Nilai keramahan dan bantuan Satpam selama berada di kantor cabang.",
    color: "yellow",
    route: "/sapa/pilih-petugas",
  },
  {
    id: "fasilitas",
    icon: fasilitasIcon,
    title: "Fasilitas",
    description: "Nilai kenyamanan dan kondisi fasilitas yang tersedia di kantor cabang.",
    color: "purple",
    route: "/sapa/pilih-fasilitas",
  },
];

export function getCategoryById(id) {
  return categories.find((c) => c.id === id);
}