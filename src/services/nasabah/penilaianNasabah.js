import axiosInstance from "../../data/interceptor/interceptor";

export async function getQuestionService({ type, categoryids, positionids }) {
  try {
    const body = { type };
    if (categoryids) body.categoryids = categoryids;
    if (positionids) body.positionids = positionids;

    const response = await axiosInstance.post("/v1/survey/getquestion", body);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Gagal mengambil data pertanyaan" };
  }
}

export async function getPosisiPetugasService({ 
  position = true,
 }) {
  try {
    const response = await axiosInstance.post("/v1/survey/position", {
      position,
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Gagal mengambil data posisi petugas" };
  }
}

export async function getPetugasService({ branchid, positionid }) {
  try {
    const response = await axiosInstance.post("/v1/survey/getemployee", {
      branchid,
      positionid,
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Gagal mengambil data petugas" };
  }
}

export async function getPremisesService({ 
  premises = true,
}) {
  try {
    const response = await axiosInstance.post("/v1/survey/allpremises", {
      premises,
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Gagal mengambil data Premise" };
  }
}

export async function getLabelRatingService({ 
  labelrating = true,
}) {
  try {
    const response = await axiosInstance.post("/v1/survey/labelrating", {
      labelrating,
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Gagal mengambil data Premise" };
  }
}

export async function getBranchService({ code }) {
  try {
    const response = await axiosInstance.post("/v1/survey/branch", {
      code,
  });
  return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Gagal mengambil data cabang" };
  }
}

export async function submitSurveyService({
  branchId,
  comment = "",
  premisesAnswers = [],
  employeeAnswers = [],
  idToken,
}) {
  try {
    const body = {
      branchid: branchId,
      comment,
      premisesanswers: premisesAnswers.map((item) => ({
        categoryid: item.categoryId,
        answers: item.answers.map((a) => ({
          questionid: a.questionId,
          ratingid: a.ratingId,
        })),
      })),
      employeeanswers: employeeAnswers.map((item) => ({
        employeeid: item.employeeId,
        answers: item.answers.map((a) => ({
          questionid: a.questionId,
          ratingid: a.ratingId,
        })),
      })),
    };

    const config = idToken
      ? { headers: { Authorization: `Bearer ${idToken}` } }
      : undefined;

    const response = await axiosInstance.post("/v1/survey/submit", body, config);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Gagal mengirim penilaian" };
  }
}

export async function getPetugasPhotoService(photoProfilePath) {
  try {
    const response = await axiosInstance.post(
      "/v1/survey/getphotoemployee",
      { photoemployee: true },
      {
        params: {
          path: photoProfilePath,
        },
        responseType: "blob",
      }
    );

    return URL.createObjectURL(response.data);
  } catch (error) {
    throw error.response?.data || { message: "Gagal mengambil foto profil" };
  }
}


