import { createSlice } from "@reduxjs/toolkit";
import {
  fetchOrders,
  fetchOrderById,
  createOrder,
  updateOrderStatus,
  updatePaymentStatus,
  assignProjectManager,
  addOrderNote,
  deleteOrder,
} from "../actions/orderActions";

const initialState = {
  orders: [],
  selectedOrder: null,
  loading: false,
  actionLoading: false,
  error: null,
  filters: {
    search: "",
    type: "all",
    status: "all",
    paymentStatus: "all",
  },
  viewMode: "table", // 'table' | 'cards'
};

const orderSlice = createSlice({
  name: "orders",
  initialState,
  reducers: {
    setSearchQuery: (state, action) => {
      state.filters.search = action.payload;
    },
    setTypeFilter: (state, action) => {
      state.filters.type = action.payload;
    },
    setStatusFilter: (state, action) => {
      state.filters.status = action.payload;
    },
    setPaymentStatusFilter: (state, action) => {
      state.filters.paymentStatus = action.payload;
    },
    resetFilters: (state) => {
      state.filters = {
        search: "",
        type: "all",
        status: "all",
        paymentStatus: "all",
      };
    },
    setViewMode: (state, action) => {
      state.viewMode = action.payload;
    },
    setSelectedOrder: (state, action) => {
      state.selectedOrder = action.payload;
    },
    clearSelectedOrder: (state) => {
      state.selectedOrder = null;
    },
  },
  extraReducers: (builder) => {
    // fetchOrders
    builder
      .addCase(fetchOrders.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchOrders.fulfilled, (state, action) => {
        state.loading = false;
        state.orders = Array.isArray(action.payload) ? action.payload : [];
      })
      .addCase(fetchOrders.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to load orders";
      });

    // fetchOrderById
    builder
      .addCase(fetchOrderById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchOrderById.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedOrder = action.payload;
        const index = state.orders.findIndex(
          (o) => (o.id || o.customId) === (action.payload.id || action.payload.customId)
        );
        if (index !== -1) {
          state.orders[index] = action.payload;
        }
      })
      .addCase(fetchOrderById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to fetch order details";
      });

    // createOrder
    builder
      .addCase(createOrder.pending, (state) => {
        state.actionLoading = true;
        state.error = null;
      })
      .addCase(createOrder.fulfilled, (state, action) => {
        state.actionLoading = false;
        state.orders.unshift(action.payload);
      })
      .addCase(createOrder.rejected, (state, action) => {
        state.actionLoading = false;
        state.error = action.payload || "Failed to create order";
      });

    // updateOrderStatus
    builder
      .addCase(updateOrderStatus.pending, (state) => {
        state.actionLoading = true;
      })
      .addCase(updateOrderStatus.fulfilled, (state, action) => {
        state.actionLoading = false;
        const updated = action.payload;
        const targetId = updated.id || updated.customId || updated._id;
        state.orders = state.orders.map((o) =>
          (o.id || o.customId || o._id) === targetId ? updated : o
        );
        if (
          state.selectedOrder &&
          (state.selectedOrder.id || state.selectedOrder.customId || state.selectedOrder._id) === targetId
        ) {
          state.selectedOrder = updated;
        }
      })
      .addCase(updateOrderStatus.rejected, (state, action) => {
        state.actionLoading = false;
        state.error = action.payload || "Failed to update order status";
      });

    // updatePaymentStatus
    builder
      .addCase(updatePaymentStatus.pending, (state) => {
        state.actionLoading = true;
      })
      .addCase(updatePaymentStatus.fulfilled, (state, action) => {
        state.actionLoading = false;
        const updated = action.payload;
        const targetId = updated.id || updated.customId || updated._id;
        state.orders = state.orders.map((o) =>
          (o.id || o.customId || o._id) === targetId ? updated : o
        );
        if (
          state.selectedOrder &&
          (state.selectedOrder.id || state.selectedOrder.customId || state.selectedOrder._id) === targetId
        ) {
          state.selectedOrder = updated;
        }
      })
      .addCase(updatePaymentStatus.rejected, (state, action) => {
        state.actionLoading = false;
        state.error = action.payload || "Failed to update payment status";
      });

    // assignProjectManager
    builder
      .addCase(assignProjectManager.pending, (state) => {
        state.actionLoading = true;
      })
      .addCase(assignProjectManager.fulfilled, (state, action) => {
        state.actionLoading = false;
        const updated = action.payload;
        const targetId = updated.id || updated.customId || updated._id;
        state.orders = state.orders.map((o) =>
          (o.id || o.customId || o._id) === targetId ? updated : o
        );
        if (
          state.selectedOrder &&
          (state.selectedOrder.id || state.selectedOrder.customId || state.selectedOrder._id) === targetId
        ) {
          state.selectedOrder = updated;
        }
      })
      .addCase(assignProjectManager.rejected, (state, action) => {
        state.actionLoading = false;
        state.error = action.payload || "Failed to assign management team";
      });

    // addOrderNote
    builder
      .addCase(addOrderNote.pending, (state) => {
        state.actionLoading = true;
      })
      .addCase(addOrderNote.fulfilled, (state, action) => {
        state.actionLoading = false;
        const updated = action.payload;
        const targetId = updated.id || updated.customId || updated._id;
        state.orders = state.orders.map((o) =>
          (o.id || o.customId || o._id) === targetId ? updated : o
        );
        if (
          state.selectedOrder &&
          (state.selectedOrder.id || state.selectedOrder.customId || state.selectedOrder._id) === targetId
        ) {
          state.selectedOrder = updated;
        }
      })
      .addCase(addOrderNote.rejected, (state, action) => {
        state.actionLoading = false;
        state.error = action.payload || "Failed to post note";
      });

    // deleteOrder
    builder
      .addCase(deleteOrder.pending, (state) => {
        state.actionLoading = true;
      })
      .addCase(deleteOrder.fulfilled, (state, action) => {
        state.actionLoading = false;
        const deletedId = action.payload;
        state.orders = state.orders.filter(
          (o) => (o.id || o.customId || o._id) !== deletedId
        );
        if (
          state.selectedOrder &&
          (state.selectedOrder.id || state.selectedOrder.customId || state.selectedOrder._id) === deletedId
        ) {
          state.selectedOrder = null;
        }
      })
      .addCase(deleteOrder.rejected, (state, action) => {
        state.actionLoading = false;
        state.error = action.payload || "Failed to delete order";
      });
  },
});

export const {
  setSearchQuery,
  setTypeFilter,
  setStatusFilter,
  setPaymentStatusFilter,
  resetFilters,
  setViewMode,
  setSelectedOrder,
  clearSelectedOrder,
} = orderSlice.actions;

// Safe Selectors
export const selectOrders = (state) =>
  state?.orders?.orders || state?.order?.orders || [];
export const selectSelectedOrder = (state) =>
  state?.orders?.selectedOrder || state?.order?.selectedOrder || null;
export const selectOrderFilters = (state) =>
  state?.orders?.filters ||
  state?.order?.filters || {
    search: "",
    type: "all",
    status: "all",
    paymentStatus: "all",
  };
export const selectOrdersLoading = (state) =>
  Boolean(state?.orders?.loading || state?.order?.loading);
export const selectOrdersActionLoading = (state) =>
  Boolean(state?.orders?.actionLoading || state?.order?.actionLoading);
export const selectOrdersError = (state) =>
  state?.orders?.error || state?.order?.error || null;
export const selectOrderViewMode = (state) =>
  state?.orders?.viewMode || state?.order?.viewMode || "table";

export default orderSlice.reducer;