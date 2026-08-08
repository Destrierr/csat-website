import axiosInstance from "../../../data/interceptor/interceptor";

export async function createLabelRatingService({ value, label }) {
  try {
    const response = await axiosInstance.post("/v1/dashboard/createlabelrating", {
      value,
      label,
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Gagal membuat label rating" };
  }
}

export async function getLabelRatingService({
  limit = 10,
  offset =  1,
  value = 0,
  label = "",
  status = "",
} = {}) {
  try {
    const response = await axiosInstance.post("/v1/dashboard/getlabelrating", {
      limit,
      offset,
      value,
      label,
      status,
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Gagal mengambil data label rating" };
  }
}

export async function updateLabelRatingService({
  id,
  value,
  label,
  status,
}) {
  try {
    const response = await axiosInstance.put("/v1/dashboard/updatelabelrating", {
      id,
      value,
      label,
      status,
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Gagal memperbarui data label rating" };
  }
}

export async function deleteLabelRatingService(id) {
  try {
    const response = await axiosInstance.delete("/v1/dashboard/deletelabelrating", {
      data: { id },
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Gagal menghapus data label rating" };
  }
}