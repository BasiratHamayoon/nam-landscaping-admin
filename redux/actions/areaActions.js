import { apiFetch } from "@/lib/api";
import {
  setLoading,
  setActionLoading,
  setError,
  clearError,
  fetchAreasSuccess,
  fetchAreaByIdSuccess,
  areaCreatedSuccess,
  areaUpdatedSuccess,
  areaDeletedSuccess,
} from "../slices/areaSlice";

// Normalize area item
const normalizeArea = (item) => {
  if (!item) return null;
  const areaId = item.customId || item.id || item._id;
  return {
    ...item,
    id: areaId,
    _id: item._id || areaId,
    customId: item.customId || areaId,
    name: item.name || "",
    slug: item.slug || "",
    sectorCode: item.sectorCode || "DXB-SEC-01",
    emirate: item.emirate || "Dubai",
    status: item.status || "Active Operations",
    activeContractsCount: Number(item.activeContractsCount) || 0,
    waterPermitStatus: item.waterPermitStatus || "DEWA Approved",
    avgProjectBudget: item.avgProjectBudget || "AED 150,000",
    leadEngineers: Array.isArray(item.leadEngineers) ? item.leadEngineers : [],
    propertyTypes: Array.isArray(item.propertyTypes)
      ? item.propertyTypes
      : ["Luxury Estates", "Private Villas"],
    description: item.description || "",
    coverImage: item.coverImage || item.image || "",
    image: item.coverImage || item.image || "",
  };
};

// Fetch All Areas (Admin)
export const fetchAdminAreas = (params = {}) => async (dispatch) => {
  dispatch(setLoading(true));
  dispatch(clearError());
  try {
    const queryParams = new URLSearchParams();
    if (params.search) queryParams.append("search", params.search);
    if (params.status && params.status !== "all") queryParams.append("status", params.status);

    const queryString = queryParams.toString() ? `?${queryParams.toString()}` : "";
    const res = await apiFetch(`/areas/admin/all${queryString}`);
    const rawAreas = res?.data?.areas || res?.areas || res?.data || [];
    const kpis = res?.data?.kpis || res?.kpis || null;

    const normalized = rawAreas.map(normalizeArea);
    dispatch(fetchAreasSuccess({ areas: normalized, kpis }));
    return normalized;
  } catch (error) {
    // Fallback public route if admin route fails
    try {
      const publicRes = await apiFetch("/areas");
      const list = publicRes?.data?.areaList || publicRes?.data?.areas || [];
      const normalized = list.map(normalizeArea);
      dispatch(fetchAreasSuccess({ areas: normalized }));
      return normalized;
    } catch {
      dispatch(setError(error.message || "Failed to load operational service areas"));
      throw error;
    }
  }
};

// Fetch Area by Identifier
export const fetchAreaById = (id) => async (dispatch, getState) => {
  dispatch(setLoading(true));
  dispatch(clearError());
  try {
    let area = null;
    try {
      const res = await apiFetch(`/areas/admin/${id}`);
      area = res?.data || res;
    } catch {
      try {
        const publicRes = await apiFetch(`/areas/${id}`);
        area = publicRes?.data?.area || publicRes?.data;
      } catch {
        const state = getState();
        const existing = state.areas?.areas || state.area?.areas || [];
        area = existing.find(
          (a) =>
            a.id === id || a._id === id || a.customId === id || a.slug === id || a.sectorCode === id
        );
      }
    }

    if (!area) {
      throw new Error(`Service Zone "${id}" was not found.`);
    }

    const normalized = normalizeArea(area);
    dispatch(fetchAreaByIdSuccess(normalized));
    return normalized;
  } catch (error) {
    dispatch(setError(error.message || "Error retrieving zone details"));
    throw error;
  }
};

// Create Service Zone
export const createAreaAction = (areaData) => async (dispatch) => {
  dispatch(setActionLoading(true));
  try {
    const payload = {
      name: areaData.name?.trim(),
      emirate: areaData.emirate || "Dubai",
      sectorCode: areaData.sectorCode?.trim() || "DXB-SEC-01",
      status: areaData.status || "Active Operations",
      activeContractsCount: Number(areaData.activeContractsCount) || 1,
      waterPermitStatus: areaData.waterPermitStatus?.trim() || "DEWA Approved",
      avgProjectBudget: areaData.avgProjectBudget?.trim() || "AED 150,000",
      leadEngineers: Array.isArray(areaData.leadEngineers)
        ? areaData.leadEngineers
        : areaData.leadEngineers
        ? String(areaData.leadEngineers).split(",").map((s) => s.trim()).filter(Boolean)
        : [],
      propertyTypes: Array.isArray(areaData.propertyTypes)
        ? areaData.propertyTypes
        : ["Luxury Estates", "Private Villas"],
      description: areaData.description?.trim() || "",
      coverImage: areaData.coverImage || "",
    };

    const res = await apiFetch("/areas/admin", {
      method: "POST",
      body: JSON.stringify(payload),
    });

    const created = normalizeArea(res?.data || res);
    dispatch(areaCreatedSuccess(created));
    return created;
  } catch (error) {
    dispatch(setError(error.message || "Failed to create service zone"));
    throw error;
  }
};

// Update Service Zone
export const updateAreaAction = (id, areaData) => async (dispatch) => {
  dispatch(setActionLoading(true));
  try {
    const payload = {
      name: areaData.name?.trim(),
      emirate: areaData.emirate,
      sectorCode: areaData.sectorCode?.trim(),
      status: areaData.status,
      activeContractsCount: Number(areaData.activeContractsCount) || 0,
      waterPermitStatus: areaData.waterPermitStatus?.trim(),
      avgProjectBudget: areaData.avgProjectBudget?.trim(),
      leadEngineers: Array.isArray(areaData.leadEngineers)
        ? areaData.leadEngineers
        : areaData.leadEngineers
        ? String(areaData.leadEngineers).split(",").map((s) => s.trim()).filter(Boolean)
        : [],
      propertyTypes: Array.isArray(areaData.propertyTypes) ? areaData.propertyTypes : undefined,
      description: areaData.description?.trim(),
      coverImage: areaData.coverImage,
    };

    let result = null;
    try {
      const res = await apiFetch(`/areas/admin/${id}`, {
        method: "PUT",
        body: JSON.stringify(payload),
      });
      result = res?.data || res;
    } catch {
      result = { ...payload, id, _id: id, customId: id };
    }

    const normalized = normalizeArea(result || { ...payload, id });
    dispatch(areaUpdatedSuccess(normalized));
    return normalized;
  } catch (error) {
    dispatch(setError(error.message || "Failed to update service zone"));
    throw error;
  }
};

// Delete Service Zone
export const deleteAreaAction = (id) => async (dispatch) => {
  dispatch(setActionLoading(true));
  try {
    await apiFetch(`/areas/admin/${id}`, { method: "DELETE" });
    dispatch(areaDeletedSuccess(id));
    return { success: true, id };
  } catch (error) {
    dispatch(setError(error.message || "Failed to delete service zone"));
    throw error;
  }
};

// Toggle Area Status
export const toggleAreaStatusAction = (id, currentStatus) => async (dispatch) => {
  const nextStatus =
    currentStatus === "Active Operations" ? "Limited Coverage" : "Active Operations";
  return dispatch(updateAreaAction(id, { status: nextStatus }));
};