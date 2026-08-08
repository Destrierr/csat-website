import axiosInstance from "../../../data/interceptor/interceptor";

export async function createPosisiService({ name }) {
  try {
    const response = await axiosInstance.post("/v1/dashboard/createposition", {
      name,
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Gagal membuat posisi" };
  }
}

export async function getPosisiService({
  limit = 10,
  offset =  1,
  name = "",
  status = "",
} = {}) {
  try {
    const response = await axiosInstance.post("/v1/dashboard/getposition", {
      limit,
      offset,
      name,
      status,
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Gagal mengambil data posisi" };
  }
}

export async function updatePosisiService({
  id,
  name,
  status,
}) {
  try {
    const response = await axiosInstance.put("/v1/dashboard/updateposition", {
      id,
      name,
      status,
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Gagal memperbarui data posisi" };
  }
}

export async function deletePosisiService(id) {
  try {
    const response = await axiosInstance.delete("/v1/dashboard/deleteposition", {
      data: { id },
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Gagal menghapus data posisi" };
  }
}