import { apiFetch } from "@/lib/api";
import {
  setProductsLoading,
  setProductsSuccess,
  setSelectedProduct,
  addProductSuccess,
  updateProductSuccess,
  removeProductSuccess,
  setProductsFailure,
} from "../slices/productSlice";

// Deep extractor that handles any backend nesting shape
const extractProducts = (raw) => {
  if (Array.isArray(raw)) return raw;
  if (Array.isArray(raw?.data?.products)) return raw.data.products; // Matches exact backend response
  if (Array.isArray(raw?.products)) return raw.products;
  if (Array.isArray(raw?.data)) return raw.data;
  if (Array.isArray(raw?.items)) return raw.items;
  return [];
};

const extractStats = (raw) => {
  return raw?.data?.stats || raw?.stats || raw?.meta || {};
};

const extractPagination = (raw, count) => {
  return (
    raw?.data?.pagination ||
    raw?.pagination || {
      total: count,
      page: 1,
      limit: 20,
      totalPages: 1,
    }
  );
};

// 1. Fetch All Products (Admin)
export const fetchAdminProducts = (params = {}) => async (dispatch) => {
  try {
    dispatch(setProductsLoading());
    const qs = new URLSearchParams(params).toString();
    const raw = await apiFetch(`/products/admin/all${qs ? `?${qs}` : ""}`, {
      method: "GET",
    });

    const products = extractProducts(raw);
    const stats = extractStats(raw);
    const pagination = extractPagination(raw, products.length);

    dispatch(
      setProductsSuccess({
        products,
        stats,
        pagination,
      })
    );

    return raw;
  } catch (err) {
    const errorMsg = err?.message || "Failed to fetch products";
    dispatch(setProductsFailure(errorMsg));
    throw err;
  }
};

// 2. Fetch Single Product by ID
export const fetchAdminProductById = (id) => async (dispatch) => {
  try {
    dispatch(setProductsLoading());
    const raw = await apiFetch(`/products/admin/${id}`, { method: "GET" });
    const product = raw?.data?.product || raw?.data || raw;
    dispatch(setSelectedProduct(product));
    return product;
  } catch (err) {
    dispatch(setProductsFailure(err?.message || "Failed to fetch product"));
    throw err;
  }
};

// 3. Create Product
export const createProductAction = (payload) => async (dispatch) => {
  try {
    dispatch(setProductsLoading());
    const isFormData = typeof FormData !== "undefined" && payload instanceof FormData;
    const raw = await apiFetch("/products/admin", {
      method: "POST",
      body: isFormData ? payload : JSON.stringify(payload),
    });

    const newProduct = raw?.data?.product || raw?.data || raw;
    dispatch(addProductSuccess(newProduct));
    return raw;
  } catch (err) {
    dispatch(setProductsFailure(err?.message || "Failed to create product"));
    throw err;
  }
};

// 4. Update Product
export const updateProductAction = (id, payload) => async (dispatch) => {
  try {
    dispatch(setProductsLoading());
    const isFormData = typeof FormData !== "undefined" && payload instanceof FormData;
    const raw = await apiFetch(`/products/admin/${id}`, {
      method: "PUT",
      body: isFormData ? payload : JSON.stringify(payload),
    });

    const updated = raw?.data?.product || raw?.data || raw;
    dispatch(updateProductSuccess(updated));
    return raw;
  } catch (err) {
    dispatch(setProductsFailure(err?.message || "Failed to update product"));
    throw err;
  }
};

// 5. Toggle Status
export const toggleProductStatusAction = (id) => async (dispatch) => {
  try {
    const raw = await apiFetch(`/products/admin/${id}/toggle-status`, {
      method: "PATCH",
      body: JSON.stringify({}),
    });

    const updated = raw?.data?.product || raw?.data || raw;
    dispatch(updateProductSuccess(updated));
    return raw;
  } catch (err) {
    dispatch(setProductsFailure(err?.message || "Failed to toggle status"));
    throw err;
  }
};

// 6. Delete Product
export const deleteProductAction = (id) => async (dispatch) => {
  try {
    const raw = await apiFetch(`/products/admin/${id}`, { method: "DELETE" });
    dispatch(removeProductSuccess(id));
    return raw;
  } catch (err) {
    dispatch(setProductsFailure(err?.message || "Failed to delete product"));
    throw err;
  }
};

// 7. Explicit Alias Exports for Edit Product Pages
export const fetchProductDetails = fetchAdminProductById;
export const fetchProductById = fetchAdminProductById;