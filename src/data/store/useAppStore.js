import { create } from "zustand";
import { persist } from "zustand/middleware";

const useAppStore = create(
  persist(
    (set) => ({
      user: null,
      role: null,

      setUser: (userData) =>
        set({
          user: userData,
          role: userData?.role ?? null,
        }),

      clearAll: () => {
        set({ user: null, role: null });
      },
    }),
    {
      name: "app-storage", // key di localStorage
      partialize: (state) => ({ user: state.user, role: state.role }),
    }
  )
);

export default useAppStore;