import axiosInstance from "../../data/interceptor/interceptor";

export async function createPegawaiCabangService({
  name,
  nip,
  email,
  mobilenumber,
  positionid,
  photoProfile,
}) {
  try {
    const formData = new FormData();
    formData.append("name", name);
    formData.append("nip", nip);
    formData.append("email", email);
    formData.append("mobilenumber", mobilenumber);
    formData.append("positionid", positionid);
    formData.append("photoProfile", photoProfile);

    const response = await axiosInstance.post("/v1/dashboard/createemployee", formData);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Gagal membuat pegawai cabang" };
  }
}

export async function importPegawaiService(file) {
  try {
    const formData = new FormData();

    formData.append("file", file);

    const response = await axiosInstance.post(
      "/v1/dashboard/importemployee",
      formData
    );

    return response.data;
  } catch (error) {
    throw (
      error.response?.data || {
        message: "Gagal mengimport data pegawai",
      }
    );
  }
}

export async function getPegawaiCabangService({
  limit = 10,
  offset =  1,
  name,
  nip,
  positionname,
  branchname,
  status,
} = {}) {
  try {
    const response = await axiosInstance.post("/v1/dashboard/getemployee", {
      limit,
      offset,
      name,
      nip,
      positionname,
      branchname,
      status,
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Gagal mengambil data pegawai cabang" };
  }
}

export async function getPegawaiPhotoService(photoProfilePath) {
  try {
    const response = await axiosInstance.get("/v1/dashboard/getphotoemployee", {
      params: { path: photoProfilePath },
      responseType: "blob",
      data: {}, // paksa Content-Type tidak di-strip axios untuk GET
    });
    return URL.createObjectURL(response.data);
  } catch (error) {
    throw error.response?.data || { message: "Gagal mengambil foto profil" };
  }
}

export async function updatePhotoPegawaiCabangService({
  id,
  photoProfile,
}) {
  try {
    const formData = new FormData();
    formData.append("id", id);
    formData.append("photoProfile", photoProfile);

    const response = await axiosInstance.put("/v1/dashboard/updateprofileemployee", formData);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Gagal memperbarui foto pegawai cabang" };
  }
}

export async function updatePegawaiCabangService({
  id,
  name,
  nip,
  email,
  mobilenumber,
  positionid,
  status,
}) {
  try {
    const response = await axiosInstance.put("/v1/dashboard/updateemployee", {
      id,
      name,
      nip,
      email,
      mobilenumber,
      positionid,
      status,
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Gagal memperbarui data pegawai" };
  }
}


export async function deleteProfilePegawaiCabangService(id) {
  try {
    const response = await axiosInstance.delete("/v1/dashboard/deleteprofileemployee", {
      data: { id },
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Gagal menghapus data profil pegawai" };
  }
}