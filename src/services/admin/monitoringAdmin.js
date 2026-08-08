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
  employeename = "",
  category = "",
  sort = "",
  month = "",
  year = 0,
  limit = 10,
  offset = 1,
} = {}) {
  try {
    const response = await axiosInstance.post("/v1/dashboardadmin/getemployee", {
      employeename, category, sort, month, year, limit, offset ,
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Gagal mengambil data employee" };
  }
}

export async function getMonitoringEmployeeDetailService({
  employeeid = "",
  year = 0,
  month = "",
} = {}) {
  try {
    const response = await axiosInstance.post("/v1/dashboardadmin/getemployeedetail", {
     employeeid, year, month,
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Gagal mengambil data detail employee" };
  }
}

export async function getMonitoringFacilityService({
  limit = 10,
  offset = 1,
  month = "",
  year = 0,
  sort = "",
} = {}) {
  try {
    const response = await axiosInstance.post("/v1/dashboardadmin/getfacility", {
      limit, 
      offset,
      month,
      year,
      sort,
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Gagal mengambil data fasilitas" };
  }
}

export async function getMonitoringFacilityDetailService({
  categoryid = "",
  year = 0,
  month = "",
} = {}) {
  try {
    const response = await axiosInstance.post("/v1/dashboardadmin/getfacilitydetail", {
     categoryid, year, month,
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Gagal mengambil data detail fasilitas" };
  }
}

export async function getMonitoringCommentService({
  limit = 10,
  offset = 1, 
  googleusername = "",
  comment = "",
  period = "",
  } = {}) {
  try {
    const response = await axiosInstance.post("/v1/dashboardadmin/getcomment", {
      limit,
      offset,
      googleusername,
      comment,
      period,
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Gagal mengambil data comment" };
  }
}
