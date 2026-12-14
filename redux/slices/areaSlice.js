import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  areas: [],
  kpis: {
    totalZones: 0,
    activeZones: 0,
    totalContracts: 0,
  },
  currentArea: null,
  loading: false,
  actionLoading: false,
  error: null,
  filters: {
    search: "",
    status: "all",
    emirate: "all",
    sortBy: "default",
  },
};

const areaSlice = createSlice({
  name: "areas",
  initialState,
  reducers: {
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    setActionLoading: (state, action) => {
      state.actionLoading = action.payload;
    },
    setError: (state, action) => {
      state.error = action.payload;
      state.loading = false;
      state.actionLoading = false;
    },
    clearError: (state) => {
      state.error = null;
    },
    fetchAreasSuccess: (state, action) => {
      state.areas = action.payload.areas || [];
      if (action.payload.kpis) {
        state.kpis = action.payload.kpis;
      } else {
        const totalZones = state.areas.length;
        const activeZones = state.areas.filter(
          (a) => (a.status || "").toLowerCase() === "active operations"
        ).length;
        const totalContracts = state.areas.reduce(
          (sum, a) => sum + (Number(a.activeContractsCount) || 0),
          0
        );
        state.kpis = { totalZones, activeZones, totalContracts };
      }
      state.loading = false;
      state.error = null;
    },
    fetchAreaByIdSuccess: (state, action) => {
      state.currentArea = action.payload;
      state.loading = false;
      state.error = null;
    },
    areaCreatedSuccess: (state, action) => {
      state.areas.unshift(action.payload);
      state.actionLoading = false;
      state.error = null;
    },
    areaUpdatedSuccess: (state, action) => {
      const updated = action.payload;
      const targetId = updated.id || updated._id || updated.customId;
      state.areas = state.areas.map((item) =>
        (item.id || item._id || item.customId) === targetId ? { ...item, ...updated } : item
      );
      if (
        state.currentArea &&
        (state.currentArea.id || state.currentArea._id || state.currentArea.customId) === targetId
      ) {
        state.currentArea = { ...state.currentArea, ...updated };
      }
      state.actionLoading = false;
      state.error = null;
    },
    areaDeletedSuccess: (state, action) => {
      const deletedId = action.payload;
      state.areas = state.areas.filter(
        (item) => (item.id || item._id || item.customId) !== deletedId
      );
      if (
        state.currentArea &&
        (state.currentArea.id || state.currentArea._id || state.currentArea.customId) === deletedId
      ) {
        state.currentArea = null;
      }
      state.actionLoading = false;
      state.error = null;
    },
    setSearchQuery: (state, action) => {
      state.filters.search = action.payload;
    },
    setStatusFilter: (state, action) => {
      state.filters.status = action.payload;
    },
    setEmirateFilter: (state, action) => {
      state.filters.emirate = action.payload;
    },
    setSortBy: (state, action) => {
      state.filters.sortBy = action.payload;
    },
    resetFilters: (state) => {
      state.filters = {
        search: "",
        status: "all",
        emirate: "all",
        sortBy: "default",
      };
    },
  },
});

export const {
  setLoading,
  setActionLoading,
  setError,
  clearError,
  fetchAreasSuccess,
  fetchAreaByIdSuccess,
  areaCreatedSuccess,
  areaUpdatedSuccess,
  areaDeletedSuccess,
  setSearchQuery,
  setStatusFilter,
  setEmirateFilter,
  setSortBy,
  resetFilters,
} = areaSlice.actions;

// Selector Functions
export const selectAreas = (state) =>
  state?.areas?.areas || state?.area?.areas || [];

export const selectAreaFilters = (state) =>
  state?.areas?.filters || state?.area?.filters || initialState.filters;

export const selectAreaKpis = (state) =>
  state?.areas?.kpis || state?.area?.kpis || initialState.kpis;

export const selectCurrentArea = (state) =>
  state?.areas?.currentArea || state?.area?.currentArea || null;

export const selectAreasLoading = (state) =>
  state?.areas?.loading || state?.area?.loading || false;

export const selectAreaActionLoading = (state) =>
  state?.areas?.actionLoading || state?.area?.actionLoading || false;

export const selectAreasError = (state) =>
  state?.areas?.error || state?.area?.error || null;

// Backward Compatibility Aliases
export const addArea = areaCreatedSuccess;
export const updateArea = areaUpdatedSuccess;
export const deleteArea = areaDeletedSuccess;

export default areaSlice.reducer;