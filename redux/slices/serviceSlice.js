import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  services: [],
  pillars: [],
  currentService: null,
  loading: false,
  actionLoading: false,
  error: null,
  totalServices: 0,
};

const serviceSlice = createSlice({
  name: "services",
  initialState,
  reducers: {
    setLoading: (state, action) => {
      state.loading = typeof action.payload === "boolean" ? action.payload : true;
    },
    setActionLoading: (state, action) => {
      state.actionLoading = typeof action.payload === "boolean" ? action.payload : true;
    },
    setError: (state, action) => {
      state.error = action.payload;
      state.loading = false;
      state.actionLoading = false;
    },
    clearError: (state) => {
      state.error = null;
    },

    // Services CRUD reducers
    fetchServicesSuccess: (state, action) => {
      state.services = Array.isArray(action.payload) ? action.payload : [];
      state.totalServices = state.services.length;
      state.loading = false;
      state.error = null;
    },
    fetchServiceByIdSuccess: (state, action) => {
      state.currentService = action.payload;
      state.loading = false;
      state.error = null;
    },
    serviceCreatedSuccess: (state, action) => {
      if (action.payload) {
        state.services.unshift(action.payload);
        state.totalServices += 1;
      }
      state.loading = false;
      state.actionLoading = false;
      state.error = null;
    },
    serviceUpdatedSuccess: (state, action) => {
      const updated = action.payload;
      if (updated) {
        const id = updated._id || updated.id;
        const index = state.services.findIndex(
          (s) => (s._id || s.id) === id
        );
        if (index !== -1) {
          state.services[index] = { ...state.services[index], ...updated };
        }
        if (
          state.currentService &&
          (state.currentService._id || state.currentService.id) === id
        ) {
          state.currentService = { ...state.currentService, ...updated };
        }
      }
      state.loading = false;
      state.actionLoading = false;
      state.error = null;
    },
    serviceDeletedSuccess: (state, action) => {
      const id = action.payload;
      state.services = state.services.filter(
        (s) => (s._id || s.id) !== id
      );
      state.totalServices = state.services.length;
      if (
        state.currentService &&
        (state.currentService._id || state.currentService.id) === id
      ) {
        state.currentService = null;
      }
      state.loading = false;
      state.actionLoading = false;
      state.error = null;
    },

    // Pillars reducers
    fetchPillarsSuccess: (state, action) => {
      state.pillars = Array.isArray(action.payload) ? action.payload : [];
      state.loading = false;
      state.error = null;
    },
    pillarCreatedSuccess: (state, action) => {
      if (action.payload) {
        state.pillars.push(action.payload);
      }
      state.loading = false;
      state.actionLoading = false;
    },
    pillarUpdatedSuccess: (state, action) => {
      const updated = action.payload;
      if (updated) {
        const id = updated._id || updated.id;
        const index = state.pillars.findIndex(
          (p) => (p._id || p.id) === id
        );
        if (index !== -1) {
          state.pillars[index] = { ...state.pillars[index], ...updated };
        }
      }
      state.loading = false;
      state.actionLoading = false;
    },
    pillarDeletedSuccess: (state, action) => {
      state.pillars = state.pillars.filter(
        (p) => (p._id || p.id) !== action.payload
      );
      state.loading = false;
      state.actionLoading = false;
    },
  },
});

// Primary Reducer Actions
export const {
  setLoading,
  setActionLoading,
  setError,
  clearError,
  fetchServicesSuccess,
  fetchServiceByIdSuccess,
  serviceCreatedSuccess,
  serviceUpdatedSuccess,
  serviceDeletedSuccess,
  fetchPillarsSuccess,
  pillarCreatedSuccess,
  pillarUpdatedSuccess,
  pillarDeletedSuccess,
} = serviceSlice.actions;

// Aliases for cross-module compatibility
export const addPillarSuccess = pillarCreatedSuccess;
export const removePillarSuccess = pillarDeletedSuccess;
export const addServiceSuccess = serviceCreatedSuccess;
export const updateServiceSuccess = serviceUpdatedSuccess;
export const deleteServiceSuccess = serviceDeletedSuccess;
export const getPillarsSuccess = fetchPillarsSuccess;
export const setPillars = fetchPillarsSuccess;

// Selectors
export const selectServices = (state) =>
  state.services?.services || state.service?.services || [];
export const selectPillars = (state) =>
  state.services?.pillars || state.service?.pillars || [];
export const selectCurrentService = (state) =>
  state.services?.currentService || state.service?.currentService || null;
export const selectServicesLoading = (state) =>
  state.services?.loading || state.service?.loading || false;
export const selectServiceActionLoading = (state) =>
  state.services?.actionLoading || state.service?.actionLoading || false;
export const selectServicesError = (state) =>
  state.services?.error || state.service?.error || null;
export const selectTotalServices = (state) =>
  state.services?.totalServices || state.service?.totalServices || 0;

export default serviceSlice.reducer;