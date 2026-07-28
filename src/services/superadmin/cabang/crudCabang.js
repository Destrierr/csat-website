import axiosInstance from "../../../data/interceptor/interceptor";

export async function createCabangService({ code, name, address, mobilenumber }) {
  try {
    const response = await axiosInstance.post("/v1/dashboard/createbranch", {
      code,
      name,
      address,
      mobilenumber,
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Gagal membuat cabang" };
  }
}

export async function getCabangService({
  limit = 10,
  offset = 0,
  name = "",
  address = "",
  status = "",
} = {}) {
  try {
    const response = await axiosInstance.post("/v1/dashboard/getbranch", {
      limit,
      offset,
      name,
      address,
      status,
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Gagal mengambil data cabang" };
  }
}

export async function updateCabangService({
  id,
  code,
  name,
  address,
  mobilenumber,
  status,
}) {
  try {
    const response = await axiosInstance.put("/v1/dashboard/updatebranch", {
      id,
      code,
      name,
      address,
      mobilenumber,
      status,
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Gagal memperbarui data cabang" };
  }
}

export async function deleteCabangService(id) {
  try {
    const response = await axiosInstance.delete("/v1/dashboard/deletebranch", {
      data: { id },
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Gagal menghapus data cabang" };
  }
}