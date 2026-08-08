import axiosInstance from "../../../data/interceptor/interceptor";

export async function createKategoriPremiseService({ name,description }) {
  try {
    const response = await axiosInstance.post("/v1/dashboard/createcategory", {
      name,
      description,
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Gagal membuat aspek premise" };
  }
}

export async function createSubKategoriPremiseService({ name }) {
  try {
    const response = await axiosInstance.post("/v1/dashboard/createsubcategorypremises", {
      name,
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Gagal membuat kategori aspek premise" };
  }
}

export async function getKategoriPremiseService({
  limit = 10,
  offset =  1,
  name = "",
  status = "",
} = {}) {
  try {
    const response = await axiosInstance.post("/v1/dashboard/getcategory", {
      limit,
      offset,
      name,
      status,
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Gagal mengambil data kategori aspek premise" };
  }
}

export async function getSubKategoriPremiseService({
  limit = 10,
  offset =  1,
  name = "",
  status = "",
} = {}) {
  try {
    const response = await axiosInstance.post("/v1/dashboard/getsubcategorypremises", {
      limit,
      offset,
      name,
      status,
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Gagal mengambil data kategori aspek premise" };
  }
}

export async function updateKategoriPremiseService({
  id,
  name,
  description,
  status,
}) {
  try {
    const response = await axiosInstance.put("/v1/dashboard/updatecategory", {
      id,
      name,
      status,
      description,
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Gagal memperbarui data kategori aspek premise" };
  }
}

export async function updateSubKategoriPremiseService({
  id,
  name,
  status,
}) {
  try {
    const response = await axiosInstance.put("/v1/dashboard/updatesubcategorypremises", {
      id,
      name,
      status,
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Gagal memperbarui data kategori aspek premise" };
  }
}

export async function deleteKategoriPremiseService(id) {
  try {
    const response = await axiosInstance.delete("/v1/dashboard/deletecategory", {
      data: { id },
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Gagal menghapus data kategori aspek premise" };
  }
}

export async function deleteSubKategoriPremiseService(id) {
  try {
    const response = await axiosInstance.delete("/v1/dashboard/deletesubcategory", {
      data: { id },
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Gagal menghapus data kategori aspek premise" };
  }
}
