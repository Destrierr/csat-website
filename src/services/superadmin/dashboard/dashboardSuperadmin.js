import axiosInstance from "../../../data/interceptor/interceptor";

export async function getSummaryService () {
   try {
    const response = await axiosInstance.get("/v1/dashboard/summary", {
      data:  {},
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Gagal mengambil data dashboard admin" };
  } 
}

export async function getMonitoringCabangService({
  branch_name = "",
  status = "ACTIVE",
  sort = "HIGHEST",
  month = "ALL",
  limit = 10,
  offset = 0,
} = {}) {
  try {
    const response = await axiosInstance.post("/v1/dashboard/monitoring/branch", {
      branch_name, status, sort, month, limit, offset,
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Gagal mengambil data monitoring cabang" };
  }
}

export async function getMonitoringDetailService (branchId) {
   try {
    const response = await axiosInstance.get(`/v1/dashboard/monitoring/branch/${branchId}`, {
      data:  {},
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Gagal mengambil data dashboard admin" };
  } 
}

export async function getStatsGlobalService () {
   try {
    const response = await axiosInstance.get("/v1/dashboard/getstatsglobal", {
      data:  {},
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Gagal mengambil data dashboard admin" };
  } 
}


export async function getDetailCommentService({
  limit = 10,
  offset = 0,
  branchcode = "ALL",
  branchname = "ALL",
  googleusername = "ALL",
  comment = "ALL",
  period = "7D",
} = {}) {
  try {
    const response = await axiosInstance.post("/v1/dashboard/detailcomment", {
      limit, offset, branchcode, branchname, googleusername, comment, period
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Gagal mengambil detail kritik dan saran" };
  }
}

export async function getStatsDailyService({
  year,
  month,
  startdate,
  enddate,
  branchid,
} = {}) {
  try {
    const response = await axiosInstance.post("/v1/dashboard/getstats/daily", {
      year, month, startdate, enddate, branchid,
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Gagal mengambil stat harian" };
  }
}

export async function getStatsMonthlyService({
  year,
  startmonth,
  endmonth,
  branchid,
} = {}) {
  try {
    const response = await axiosInstance.post("/v1/dashboard/getstats/monthly", {
      year, startmonth, endmonth, branchid,
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Gagal mengambil stat bulanan" };
  }
}

export async function getStatsYearlyService({
  year,
  branchid,
} = {}) {
  try {
    const response = await axiosInstance.post("/v1/dashboard/getstats/yearly", {
      year, branchid,
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Gagal mengambil stat tahunan" };
  }
}