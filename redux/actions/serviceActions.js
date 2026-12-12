import apiFetch from "@/lib/api";
import {
  setLoading,
  setActionLoading,
  setError,
  fetchServicesSuccess,
  fetchServiceByIdSuccess,
  serviceCreatedSuccess,
  serviceUpdatedSuccess,
  serviceDeletedSuccess,
  fetchPillarsSuccess,
  pillarCreatedSuccess,
  pillarDeletedSuccess,
} from "../slices/serviceSlice";

// Normalizer to align backend schema with dashboard UI
const normalizeService = (item) => {
  if (!item) return null;
  return {
    ...item,
    id: item._id || item.id,
    _id: item._id || item.id,
    title: item.title || item.name || "",
    subtitle: item.subtitle || item.tagline || item.shortDescription || "",
    description: item.description || item.shortDescription || "",
    price: item.price !== undefined ? item.price : item.startingPrice || 0,
    startingPrice: item.startingPrice || item.price || 0,
    duration: item.duration || "On Assessment",
    warranty: item.warranty || "Standard Guarantee",
    status: (item.status || (item.isActive ? "active" : "draft")).toLowerCase(),
    isActive: (item.status || "").toLowerCase() === "active" || Boolean(item.isActive),
    coverImage: item.coverImage || item.image || "",
    image: item.image || item.coverImage || "",
    galleryImages: Array.isArray(item.galleryImages)
      ? item.galleryImages
      : Array.isArray(item.images)
      ? item.images
      : [],
    inclusions: Array.isArray(item.inclusions)
      ? item.inclusions
      : Array.isArray(item.features)
      ? item.features
      : [],
    exclusions: Array.isArray(item.exclusions) ? item.exclusions : [],
    pillar:
      typeof item.pillar === "object" && item.pillar !== null
        ? item.pillar._id || item.pillar.id || ""
        : item.pillar || item.pillarId || item.pillarSlug || "",
    pillarId: item.pillarId || item.pillar || "",
    pillarSlug: item.pillarSlug || "",
    parentName: item.parentName || "",
    slug: item.slug || "",
  };
};

const extractServices = (raw) => {
  let list = [];
  if (Array.isArray(raw)) list = raw;
  else if (Array.isArray(raw?.data?.subServices)) list = raw.data.subServices;
  else if (Array.isArray(raw?.subServices)) list = raw.subServices;
  else if (Array.isArray(raw?.data?.services)) list = raw.data.services;
  else if (Array.isArray(raw?.services)) list = raw.services;
  else if (Array.isArray(raw?.data)) list = raw.data;

  return list.map(normalizeService);
};

const extractPillars = (raw) => {
  let list = [];
  if (Array.isArray(raw)) list = raw;
  else if (Array.isArray(raw?.data?.pillars)) list = raw.data.pillars;
  else if (Array.isArray(raw?.pillars)) list = raw.pillars;
  else if (Array.isArray(raw?.data?.serviceCategories)) list = raw.data.serviceCategories;
  else if (Array.isArray(raw?.serviceCategories)) list = raw.serviceCategories;
  else if (Array.isArray(raw?.data)) list = raw.data;

  return list.map((p) => ({
    ...p,
    id: p._id || p.id,
    _id: p._id || p.id,
    title: p.title || p.name || "",
    name: p.name || p.title || "",
  }));
};

// 1. Fetch All Services
export const fetchServices = (params = {}) => async (dispatch) => {
  dispatch(setLoading(true));
  try {
    const query = new URLSearchParams(params).toString();
    const endpoint = `/services${query ? `?${query}` : ""}`;
    const payload = await apiFetch(endpoint);

    const services = extractServices(payload);
    const pillars = extractPillars(payload);

    dispatch(fetchServicesSuccess(services));
    if (pillars.length > 0) {
      dispatch(fetchPillarsSuccess(pillars));
    }
    return services;
  } catch (error) {
    dispatch(setError(error.message));
    throw error;
  }
};
export const fetchAdminServices = fetchServices;
export const fetchServicesAction = fetchServices;
export const fetchSubServicesAction = fetchServices;

// 2. Fetch Pillars
export const fetchPillars = () => async (dispatch) => {
  try {
    const payload = await apiFetch("/services");
    const pillars = extractPillars(payload);
    dispatch(fetchPillarsSuccess(pillars));
    return pillars;
  } catch (error) {
    console.error("fetchPillars error:", error);
    return [];
  }
};
export const fetchPillarsAction = fetchPillars;

// 3. Fetch Service by ID with Fallback
export const fetchServiceById = (id) => async (dispatch, getState) => {
  dispatch(setLoading(true));
  try {
    let service = null;

    // Try direct endpoint first
    try {
      const payload = await apiFetch(`/services/${id}`);
      service = payload?.data?.service || payload?.service || payload?.data;
    } catch {
      // Fallback: search within the full catalog
      const catalogPayload = await apiFetch("/services");
      const allSub = catalogPayload?.data?.subServices || [];
      const allPillars =
        catalogPayload?.data?.pillars || catalogPayload?.data?.serviceCategories || [];
      const allServices = catalogPayload?.data?.services || [];
      const combined = [...allSub, ...allPillars, ...allServices];

      service = combined.find(
        (item) => (item._id || item.id) === id || item.slug === id
      );
    }

    // Fallback: check Redux cache
    if (!service) {
      const state = getState();
      const existing = state.services?.services || state.service?.services || [];
      service = existing.find(
        (item) => (item._id || item.id) === id || item.slug === id
      );
    }

    if (!service) {
      throw new Error(`Service package with ID "${id}" was not found.`);
    }

    const normalized = normalizeService(service);
    dispatch(fetchServiceByIdSuccess(normalized));
    return normalized;
  } catch (error) {
    dispatch(setError(error.message));
    throw error;
  }
};
export const fetchServiceByIdAction = fetchServiceById;

// 4. Create Service
export const createService = (serviceData) => async (dispatch) => {
  dispatch(setActionLoading(true));
  try {
    const payload = await apiFetch("/services", {
      method: "POST",
      body: JSON.stringify(serviceData),
    });
    const created = normalizeService(
      payload?.data?.service || payload?.service || payload?.data || payload
    );
    dispatch(serviceCreatedSuccess(created));
    return created;
  } catch (error) {
    dispatch(setError(error.message));
    throw error;
  }
};
export const createServiceAction = createService;
export const createSubServiceAction = createService;

// 5. Update Service
export const updateService = (id, serviceData) => async (dispatch) => {
  dispatch(setActionLoading(true));
  try {
    const payload = await apiFetch(`/services/${id}`, {
      method: "PUT",
      body: JSON.stringify(serviceData),
    });
    const updated = normalizeService(
      payload?.data?.service || payload?.service || payload?.data || { ...serviceData, _id: id, id }
    );
    dispatch(serviceUpdatedSuccess(updated));
    return updated;
  } catch (error) {
    dispatch(setError(error.message));
    throw error;
  }
};
export const updateServiceAction = updateService;
export const updateSubServiceAction = updateService;

// 6. Toggle Status
export const toggleServiceStatusAction = (id, currentStatus) => async (dispatch) => {
  const nextStatus = (currentStatus || "").toLowerCase() === "active" ? "draft" : "active";
  try {
    const payload = await apiFetch(`/services/${id}`, {
      method: "PUT",
      body: JSON.stringify({ status: nextStatus, isActive: nextStatus === "active" }),
    });
    const updated = normalizeService(
      payload?.data?.service || payload?.service || payload?.data || { _id: id, id, status: nextStatus }
    );
    dispatch(serviceUpdatedSuccess(updated));
    return updated;
  } catch (error) {
    dispatch(setError(error.message));
    throw error;
  }
};
export const toggleServiceStatus = toggleServiceStatusAction;

// 7. Delete Service
export const deleteService = (id) => async (dispatch) => {
  try {
    await apiFetch(`/services/${id}`, { method: "DELETE" });
    dispatch(serviceDeletedSuccess(id));
    return true;
  } catch (error) {
    dispatch(setError(error.message));
    throw error;
  }
};
export const deleteServiceAction = deleteService;
export const deleteSubServiceAction = deleteService;

// 8. Create Pillar
export const createPillar = (pillarData) => async (dispatch) => {
  try {
    const payload = await apiFetch("/services", {
      method: "POST",
      body: JSON.stringify({ ...pillarData, isPillar: true }),
    });
    const pillar = payload?.data?.pillar || payload?.pillar || payload?.data || payload;
    dispatch(pillarCreatedSuccess(pillar));
    return pillar;
  } catch (error) {
    throw error;
  }
};
export const createPillarAction = createPillar;