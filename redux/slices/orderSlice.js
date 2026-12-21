import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  orders: [],
  isLoading: false,
  error: null,
  isLoaded: false,
};

const idsOf = (o) =>
  [o?._id, o?.id, o?.customId, o?.orderNumber].filter(Boolean).map(String);

const orderSlice = createSlice({
  name: 'orders',
  initialState,
  reducers: {
    fetchOrdersStart: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    fetchOrdersSuccess: (state, action) => {
      state.isLoading = false;
      state.orders = Array.isArray(action.payload) ? action.payload : [];
      state.isLoaded = true;
      state.error = null;
    },
    fetchOrdersFailure: (state, action) => {
      state.isLoading = false;
      state.error = action.payload || 'Failed to fetch orders';
      state.isLoaded = true;
    },
    updateOrderInState: (state, action) => {
      const updated = action.payload;
      if (!updated) return;
      const targetIds = idsOf(updated);
      const index = state.orders.findIndex((o) =>
        idsOf(o).some((x) => targetIds.includes(x))
      );
      if (index !== -1) {
        state.orders[index] = { ...state.orders[index], ...updated };
      }
    },
    addNoteToOrderInState: (state, action) => {
      const { orderId, note } = action.payload;
      const target = String(orderId);
      const index = state.orders.findIndex((o) => idsOf(o).includes(target));
      if (index !== -1) {
        const existingNotes = Array.isArray(state.orders[index].notes)
          ? state.orders[index].notes
          : [];
        state.orders[index].notes = [note, ...existingNotes];
      }
    },
    removeOrderFromState: (state, action) => {
      const target = String(action.payload);
      state.orders = state.orders.filter((o) => !idsOf(o).includes(target));
    },
  },
});

export const {
  fetchOrdersStart,
  fetchOrdersSuccess,
  fetchOrdersFailure,
  updateOrderInState,
  addNoteToOrderInState,
  removeOrderFromState,
} = orderSlice.actions;

export default orderSlice.reducer;