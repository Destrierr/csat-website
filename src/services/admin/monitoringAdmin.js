import axiosInstance from "../../data/interceptor/interceptor";

export async function getDashboardAdminService() {
try {
    const response = await axiosInstance.get("/v1/dashboardadmin/main", {
      data:  {},
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Gagal mengambil data dashboard admin"};
  }
}

export async function getMonitoringPenilaianService() {
try {
    const response = await axiosInstance.get("/v1/dashboardadmin/getmonitoringpenilaian", {
      data:  {},
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Gagal mengambil data monitoring penilaian" };
  }
}

export async function getMonitoringEmployeeService({
  employeename = "ALL",
  category = "ALL",
  sort = "LOWEST",
  month = "ALL",
  limit = 10,
  offset = 1,
} = {}) {
  try {
    const response = await axiosInstance.post("/v1/dashboardadmin/getemployee", {
      data:  employeename, category, sort, month, limit, offset ,
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Gagal mengambil data employee" };
  }
}

export async function getMonitoringFacilityService({
  limit = 10,
  offset = 1,
} = {}) {
  try {
    const response = await axiosInstance.post("/v1/dashboardadmin/facility", {
      data: limit, offset ,
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Gagal mengambil data fasilitas" };
  }
}

export async function getMonitoringCommentService({
  limit = 10,
  offset = 1,
} = {}) {
  try {
    const response = await axiosInstance.post("/v1/dashboardadmin/comment", {
      data: limit, offset ,
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Gagal mengambil data comment" };
  }
}
