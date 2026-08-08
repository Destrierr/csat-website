import axiosInstance from "../../../data/interceptor/interceptor";

export async function createRoleService({ rolename }) {
  try {
    const response = await axiosInstance.post("/v1/dashboard/createrole", {
      rolename,
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Gagal membuat role" };
  }
}

export async function getRoleService({
  limit = 10,
  offset =  1,
  rolename = "",
  status = "",
} = {}) {
  try {
    const response = await axiosInstance.post("/v1/dashboard/getrole", {
      limit,
      offset,
      rolename,
      status,
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Gagal mengambil data role" };
  }
}

export async function updateRoleService({
  id,
  rolename,
  status,
}) {
  try {
    const response = await axiosInstance.put("/v1/dashboard/updaterole", {
      id,
      rolename,
      status,
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Gagal memperbarui data role" };
  }
}

export async function deleteRoleService(id) {
  try {
    const response = await axiosInstance.delete("/v1/dashboard/deleterole", {
      data: { id },
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Gagal menghapus data role" };
  }
}
