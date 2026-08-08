import axiosInstance from "../../../data/interceptor/interceptor";

export async function createCabangService({ code, parentid, name, address, mobilenumber, city, province, jenis, level }) {
  try {
    const response = await axiosInstance.post("/v1/dashboard/createbranch", {
      code,
      parentid,
      name,
      address,
      mobilenumber,
      city,
      province,
      jenis,
      level,
  });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Gagal membuat cabang" };
  }
}

export async function getCabangService({
  limit = 10,
  offset =  1,
  name = "",
  address = "",
  jenis = "",
  level = "",
  status = "",
} = {}) {
  try {
    const response = await axiosInstance.post("/v1/dashboard/getbranch", {
      limit,
      offset,
      name,
      address,
      jenis, 
      level,
      status,
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Gagal mengambil data cabang" };
  }
}

export async function updateCabangService({
  id,
  parentid,
  code,
  name,
  address,
  mobilenumber,
  city,
  province,
  jenis,
  level,
  status,
}) {
  try {
    const response = await axiosInstance.put("/v1/dashboard/updatebranch", {
      id,
      parentid,
      code,
      name,
      address,
      mobilenumber,
      city,
      province,
      jenis,
      level,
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

export async function getRegionCabangService({
  province
} = {}) {
  try {
    const response = await axiosInstance.post("/v1/dashboard/getregion", {
      province
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Gagal mengambil data region" };
  }
}