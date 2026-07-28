import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

const initialSession = {
  selectedCategories: [],
  queue: [],
  completedCategories: [],
  selectedEmployees: {},
  selectedFacilities: [],
  petugasAnswers: {},
  facilityAnswers: {},
  feedback: "",
};

const initialReferenceData = {
  positions: [],
  ratingLabels: [],
};

export const useSurveyStore = create(
  persist(
    (set, get) => ({
      branch: null,
      nasabah: null,
      ...initialSession,
      ...initialReferenceData,

      setBranch: (branch) => set({ branch }),
      setNasabah: (nasabah) => set({ nasabah }),
      setPositions: (positions) => set({ positions }),
      setRatingLabels: (ratingLabels) => set({ ratingLabels }),

      completeCurrentCategory: () =>
        set((state) => {
          const [done, ...rest] = state.queue;
          if (!done) return {};
          return {
            queue: rest,
            completedCategories: [...state.completedCategories, done],
          };
        }),

      startSession: (selectedCategories) =>
        set({
          ...initialSession,          // hanya reset data sesi
          selectedCategories,
          queue: [...selectedCategories],
        }),

      setEmployeesForCategory: (categoryId, employees) =>
        set((state) => ({
          selectedEmployees: { ...state.selectedEmployees, [categoryId]: employees },
        })),

      addPetugasAnswers: (employeeId, answersForEmployee) =>
        set((state) => ({
          petugasAnswers: {
            ...state.petugasAnswers,
            [employeeId]: { ...state.petugasAnswers[employeeId], ...answersForEmployee },
          },
        })),

      setSelectedFacilities: (facilities) => set({ selectedFacilities: facilities }),

      addFacilityAnswers: (facilityId, answersForFacility) =>
        set((state) => ({
          facilityAnswers: {
            ...state.facilityAnswers,
            [facilityId]: { ...state.facilityAnswers[facilityId], ...answersForFacility },
          },
        })),

      setFeedback: (feedback) => set({ feedback }),

      queueAdditionalCategories: (ids) =>
        set((state) => ({
          selectedCategories: Array.from(new Set([...state.selectedCategories, ...ids])),
          queue: ids,
        })),

      clearSession: () => set({ ...initialSession }), // juga hanya reset data sesi
    }),
    {
      name: "sapa-survey-store",
      storage: createJSONStorage(() => sessionStorage),
    }
  )
);