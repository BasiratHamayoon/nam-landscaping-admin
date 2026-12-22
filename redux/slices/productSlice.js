import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  products: [],
  stats: {
    totalProducts: 0,
    activeProducts: 0,
    totalValuation: 0,
    lowStockCount: 0,
    outOfStockCount: 0,
  },
  selectedProduct: null,
  pagination: { total: 0, page: 1, limit: 20, totalPages: 1 },
  loading: false,
  error: null,
};

function computeStats(products) {
  const list = Array.isArray(products) ? products : [];
  return {
    totalProducts: list.length,
    activeProducts: list.filter((p) => p.status === "Active").length,
    totalValuation: list.reduce(
      (sum, p) => sum + (Number(p.price) || 0) * (Number(p.stock) || 0),
      0
    ),
    lowStockCount: list.filter(
      (p) => p.stock > 0 && p.stock <= (p.lowStockThreshold ?? 5)
    ).length,
    outOfStockCount: list.filter((p) => (p.stock ?? 0) <= 0).length,
  };
}

const productSlice = createSlice({
  name: "products",
  initialState,
  reducers: {
    setProductsLoading: (state) => {
      state.loading = true;
      state.error = null;
    },
    setProductsSuccess: (state, action) => {
      state.loading = false;
      const payload = action.payload;

      // Extract products array from any nesting
      let items = [];
      if (Array.isArray(payload)) {
        items = payload;
      } else if (Array.isArray(payload?.products)) {
        items = payload.products;
      } else if (Array.isArray(payload?.data?.products)) {
        items = payload.data.products;
      } else if (Array.isArray(payload?.data)) {
        items = payload.data;
      }

      state.products = items;

      // Extract or compute stats
      const incomingStats = payload?.stats || payload?.data?.stats || {};
      const computed = computeStats(items);
      state.stats = {
        totalProducts: incomingStats.totalProducts ?? computed.totalProducts,
        activeProducts: incomingStats.activeProducts ?? computed.activeProducts,
        totalValuation: incomingStats.totalValuation ?? computed.totalValuation,
        lowStockCount: incomingStats.lowStockCount ?? computed.lowStockCount,
        outOfStockCount: incomingStats.outOfStockCount ?? computed.outOfStockCount,
      };

      state.pagination = payload?.pagination || {
        total: items.length,
        page: 1,
        limit: 20,
        totalPages: 1,
      };
      state.error = null;
    },
    setSelectedProduct: (state, action) => {
      state.loading = false;
      state.selectedProduct = action.payload;
      state.error = null;
    },
    addProductSuccess: (state, action) => {
      state.loading = false;
      state.products.unshift(action.payload);
      state.stats = { ...state.stats, ...computeStats(state.products) };
      state.error = null;
    },
    updateProductSuccess: (state, action) => {
      state.loading = false;
      const updated = action.payload;
      const id = updated._id || updated.id;
      const idx = state.products.findIndex((p) => (p._id || p.id) === id);
      if (idx !== -1) state.products[idx] = updated;
      if (
        state.selectedProduct &&
        (state.selectedProduct._id || state.selectedProduct.id) === id
      ) {
        state.selectedProduct = updated;
      }
      state.stats = { ...state.stats, ...computeStats(state.products) };
      state.error = null;
    },
    removeProductSuccess: (state, action) => {
      state.loading = false;
      const id = action.payload;
      state.products = state.products.filter((p) => (p._id || p.id) !== id);
      state.stats = { ...state.stats, ...computeStats(state.products) };
      state.error = null;
    },
    setProductsFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
  },
});

export const {
  setProductsLoading,
  setProductsSuccess,
  setSelectedProduct,
  addProductSuccess,
  updateProductSuccess,
  removeProductSuccess,
  setProductsFailure,
} = productSlice.actions;

// ---------- Selectors (used across dashboard pages) ----------
export const selectProducts = (state) => state.products?.products || [];
export const selectProductStats = (state) => state.products?.stats || initialState.stats;
export const selectSelectedProduct = (state) => state.products?.selectedProduct || null;
export const selectProductPagination = (state) => state.products?.pagination || initialState.pagination;
export const selectProductsLoading = (state) => Boolean(state.products?.loading);
export const selectProductsError = (state) => state.products?.error || null;

export default productSlice.reducer;