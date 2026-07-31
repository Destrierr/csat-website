import { createBrowserRouter, RouterProvider } from "react-router-dom";
import LoginPage from "./pages/LoginPage";
import AppLayout from "./layouts/AppLayout";
import ProtectedRoute from "./components/route/ProtectedRoute";
import DashboardSuperadminPage from "./pages/superadmin/DashboardSuperadmin";
import DashboardAdminPage from "./pages/admin/DashboardAdmin";
import MonitoringCabangPage from "./pages/superadmin/MonitoringCabang";
import ManajemenCabangPage from "./pages/superadmin/ManajemenCabang";
import ManajemenUserCabangPage from "./pages/superadmin/ManajemenUserCabang";
import ManajemenRolePage from "./pages/superadmin/ManajemenRole";
import ManajemenPosisiPage from "./pages/superadmin/ManajemenPosisi";
import MonitoringPegawaiPage from "./pages/superadmin/MonitoringPegawai";
import ManajemenKategoriPenilaianPage from "./pages/superadmin/Manajemenkategoripenilaian";
import ManajemenAspekPremisePage from "./pages/superadmin/ManajemenAspekPremise";
import ManajemenPertanyaanPage from "./pages/superadmin/ManajemenPertanyaan";
import ManajemenLabelRatingPage from "./pages/superadmin/ManajemenLabelRating";
import ManajemenQrcodePage from "./pages/admin/ManajemenQrcodePage";
import ManajemenPegawaiCabangPage from "./pages/admin/ManajemenPegawaiCabang";
import RiwayatPenilaianPage from "./pages/admin/RiwayatPenilaian";
import MonitoringPenilaianPage from "./pages/admin/MonitoringPenilaian";
import MonitoringKritikSaranPage from "./pages/superadmin/MonitoringKritikSaran";
import MonitoringCabangDetailPage from "./pages/superadmin/MonitoringCabangDetailPage";
import PengaturanPage from "./pages/superadmin/Pengaturan";

import WelcomeScreenPage  from "./pages/nasabah/WelcomeScreenPage";
import PilihLayananPage from "./pages/nasabah/PilihLayananPage";
import PilihPetugasPage from "./pages/nasabah/PilihPetugasPage";
import PilihFasilitasPage from "./pages/nasabah/PilihFasilitasPage";
import PenilaianPetugasPage from "./pages/nasabah/PenilaianPetugasPage";
import PenilaianFasilitasPage from "./pages/nasabah/PenilaianFasilitasPage";
import KritikSaranPage from "./pages/nasabah/KritikSaranPage";
import PenutupPage from "./pages/nasabah/PenutupPage";
import SelesaiPage from "./pages/nasabah/SelesaiPage";

const router = createBrowserRouter([
  { path: "/", element: <LoginPage /> },
  {
    path: "/",
    element: <AppLayout />,
    children: [
      {
        element: <ProtectedRoute allowedRoles={["superadmin"]} />,
        children: [
          { path: "dashboard", element: <DashboardSuperadminPage /> },
          { path: "monitoring", element: <MonitoringCabangPage /> },
          { path: "manajemen-cabang", element: <ManajemenCabangPage /> },
          { path: "manajemen-usercabang", element: <ManajemenUserCabangPage /> },
          { path: "manajemen-role", element: <ManajemenRolePage /> },
          { path: "manajemen-posisi", element: <ManajemenPosisiPage /> },
          { path: "monitoring-pegawai", element: <MonitoringPegawaiPage /> },
          { path: "monitoring-kritiksaran", element: <MonitoringKritikSaranPage /> },
          { path: "pertanyaan", element: <ManajemenPertanyaanPage /> },
          { path: "pertanyaan/penilaian-petugas", element: <ManajemenKategoriPenilaianPage /> },
          { path: "pertanyaan/penilaian-premise", element: <ManajemenAspekPremisePage /> },
          { path: "pertanyaan/label-rating", element: <ManajemenLabelRatingPage /> },
          { path: "monitoring-detailcabang/:branchId", element: <MonitoringCabangDetailPage /> },
          { path: "pengaturan", element: <PengaturanPage /> },
        ],
      },
      {
        element: <ProtectedRoute allowedRoles={["admin"]} />,
        children: [
          { path: "dashboard-admin", element: <DashboardAdminPage /> },
          { path: "monitoring-penilaian", element: <MonitoringPenilaianPage /> },
          { path: "riwayat-penilaian", element: <RiwayatPenilaianPage /> },
          { path: "manajemen-pegawai", element: <ManajemenPegawaiCabangPage /> },
          { path: "manajemen-qr", element: <ManajemenQrcodePage /> }, 
          { path: "pengaturan-sandi", element: <PengaturanPage /> },       
        ],
      },
    ],
  },
  {
    path: "/sapa/:branchCode",
    children: [
      { index: true, element: <WelcomeScreenPage /> },
      { path: "pilih-layanan", element: <PilihLayananPage /> },
      { path: "pilih-petugas", element: <PilihPetugasPage /> },
      { path: "pilih-fasilitas", element: <PilihFasilitasPage /> },
      { path: "penilaian-petugas", element: <PenilaianPetugasPage /> },
      { path: "penilaian-fasilitas", element: <PenilaianFasilitasPage /> },
      { path: "kritik-saran", element: <KritikSaranPage /> },
      { path: "penutup", element: <PenutupPage /> },
      { path: "selesai", element: <SelesaiPage /> },
    ],
  },
]);

function App() {
  return <RouterProvider router={router} />;
}

export default App;