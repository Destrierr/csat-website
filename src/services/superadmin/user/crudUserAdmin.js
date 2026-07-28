import axiosInstance from "../../../data/interceptor/interceptor";

export async function createUserCabangService({
  name,
  email,
  username,
  password,
  mobilenumber,
  photoProfile,
  roleid,
  branchid,
}) {
  try {
    const formData = new FormData();
    formData.append("name", name);
    formData.append("email", email);
    formData.append("username", username);
    formData.append("password", password);
    formData.append("mobilenumber", mobilenumber);
    formData.append("photoProfile", photoProfile);
    formData.append("roleid", roleid);
    formData.append("branchid", branchid);

    const response = await axiosInstance.post("/v1/dashboard/createadminbranch", formData);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Gagal membuat admin cabang" };
  }
}

export async function getUserCabangService({
  limit = 10,
  offset = 0,
  name = "",
  username = "",
  rolename = "",
  branchname = "",
  status = "",
} = {}) {
  try {
    const response = await axiosInstance.post("/v1/dashboard/getuser", {
      limit,
      offset,
      name,
      username,
      rolename,
      branchname,
      status,
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Gagal mengambil data user cabang" };
  }
}

export async function getUserPhotoService(photoProfilePath) {
  try {
    const response = await axiosInstance.get("/v1/dashboard/getphotouser", {
      params: { path: photoProfilePath },
      responseType: "blob",
      data: {}, // paksa Content-Type tidak di-strip axios untuk GET
    });
    return URL.createObjectURL(response.data);
  } catch (error) {
    throw error.response?.data || { message: "Gagal mengambil foto profil" };
  }
}

export async function updateUserCabangService({
  id,
  name,
  email,
  username,
  password,
  mobilenumber,
  status,
  roleid,
  branchid,
}) {
  try {
    const response = await axiosInstance.put("/v1/dashboard/updateadminbranch", {
      id,
      name,
      email,
      username,
      password,
      mobilenumber,
      status,
      roleid,
      branchid,
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Gagal memperbarui data user" };
  }
}

export async function deleteUserCabangService(id) {
  try {
    const response = await axiosInstance.request({
      method: "DELETE",
      url: "/v1/dashboard/deleteuser",
      data: { id },
      headers: {
        "Content-Type": "application/json",
      },
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Gagal menghapus data user" };
  }
}