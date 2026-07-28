import { createContext, useContext, useState } from "react";

const SurveyContext = createContext();

const initialSurvey = {
  // ===============================
  // Informasi Survey
  // ===============================
  branchCode: "",

  // Semua kategori yang dipilih di halaman pertama
  selectedCategories: [],

  // Queue kategori yang sedang diproses
  queue: [],

  // Kategori yang sudah selesai
  ratedCategories: [],

  // ===============================
  // Petugas
  // ===============================

  // {
  //    teller:[{...}],
  //    cs:[{...}],
  //    satpam:[{...}]
  // }
  selectedEmployees: {},

  // ===============================
  // Fasilitas
  // ===============================

  // ["toilet","atm-gallery"]
  selectedFacilities: [],

  // ===============================
  // Semua Jawaban
  // ===============================

  answers: {
    // {
    //   teller:{
    //      employeeId:{
    //          q1:5,
    //          q2:4
    //      }
    //   }
    petugas: {},

    // {
    //   toilet:{
    //      q1:5
    //   }
    fasilitas: {},
  },

  // ===============================
  // Kritik Saran
  // ===============================

  feedback: "",
};

export function SurveyProvider({ children }) {
  const [survey, setSurvey] = useState(initialSurvey);

  const resetSurvey = () => {
    setSurvey(initialSurvey);
  };

  return (
    <SurveyContext.Provider
      value={{
        survey,
        setSurvey,
        resetSurvey,
      }}
    >
      {children}
    </SurveyContext.Provider>
  );
}

export function useSurvey() {
  const context = useContext(SurveyContext);

  if (!context) {
    throw new Error("useSurvey harus digunakan di dalam SurveyProvider");
  }

  return context;
}