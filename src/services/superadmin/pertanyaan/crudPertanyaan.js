import axiosInstance from "../../../data/interceptor/interceptor";

export async function createPertanyaanService({ question, positionid, subcategoryid, categoryid }) {
  try {
    const payload = { question };

    if (positionid) {
      payload.positionid = positionid;
    }

    if (categoryid) {
      payload.categoryid = categoryid;
    }

    if (subcategoryid) {
      payload.subcategoryid = subcategoryid;
    }

    const response = await axiosInstance.post("/v1/dashboard/createquestion", payload);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Gagal membuat pertanyaan" };
  }
}

export async function getPertanyaanService({
  limit = 10,
  offset =  1,
  name = "",
  type = "",
  status = "",
} = {}) {
  try {
    const response = await axiosInstance.post("/v1/dashboard/getquestion", {
      limit,
      offset,
      name,
      type,
      status,
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Gagal mengambil data pertanyaan" };
  }
}

export async function updatePertanyaanService({
  id,
  positionid,
  subcategoryid,
  categoryid,
  question,
  status,
}) {
  try {
    const payload = { id, question, status };

    if (positionid) {
      payload.positionid = positionid;
    }

    if (categoryid) {
      payload.categoryid = categoryid;
    }

    if (subcategoryid) {
      payload.subcategoryid = subcategoryid;
    }

    const response = await axiosInstance.put("/v1/dashboard/updatequestion", payload);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Gagal memperbarui data pertanyaan" };
  }
}

export async function deletePertanyaanService(id) {
  try {
    const response = await axiosInstance.delete("/v1/dashboard/deletequestion", {
      data: { id },
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Gagal menghapus data pertanyaan" };
  }
}

export async function getCardQuestionService({ 
  cardquestion = true,
}) {
  try {
    const response = await axiosInstance.post("/v1/dashboard/cardquestion", {
      cardquestion,
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Gagal mengambil data Card Question" };
  }
}