import { createAsyncThunk } from "@reduxjs/toolkit";

const API_BASE = "/api/v1/orders";

const getAuthHeaders = () => {
  const headers = {
    "Content-Type": "application/json",
  };
  if (typeof window !== "undefined") {
    const token =
      localStorage.getItem("adminToken") ||
      localStorage.getItem("token") ||
      sessionStorage.getItem("adminToken");
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }
  }
  return headers;
};

// Fetch all orders/contracts
export const fetchOrders = createAsyncThunk(
  "orders/fetchAll",
  async (_, { rejectWithValue }) => {
    try {
      const res = await fetch(`${API_BASE}/admin/all`, {
        method: "GET",
        headers: getAuthHeaders(),
      });
      const data = await res.json();
      if (!res.ok) {
        return rejectWithValue(data?.message || "Failed to fetch orders");
      }
      if (Array.isArray(data)) return data;
      if (Array.isArray(data?.orders)) return data.orders;
      if (Array.isArray(data?.data)) return data.data;
      return [];
    } catch (err) {
      return rejectWithValue(err.message || "Network error fetching orders");
    }
  }
);

// Fetch single order by customId or _id
export const fetchOrderById = createAsyncThunk(
  "orders/fetchById",
  async (id, { rejectWithValue }) => {
    try {
      const res = await fetch(`${API_BASE}/admin/${id}`, {
        method: "GET",
        headers: getAuthHeaders(),
      });
      const data = await res.json();
      if (!res.ok) {
        return rejectWithValue(data?.message || "Order not found");
      }
      return data?.order || data?.data || data;
    } catch (err) {
      return rejectWithValue(err.message || "Failed to fetch order details");
    }
  }
);

// Create new contract or order (Admin)
export const createOrder = createAsyncThunk(
  "orders/create",
  async (orderData, { rejectWithValue }) => {
    try {
      const res = await fetch(`${API_BASE}/admin`, {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify(orderData),
      });
      const data = await res.json();
      if (!res.ok) {
        return rejectWithValue(data?.message || "Failed to create order");
      }
      return data?.order || data?.data || data;
    } catch (err) {
      return rejectWithValue(err.message || "Network error creating order");
    }
  }
);

// Update status, progress & milestone
export const updateOrderStatus = createAsyncThunk(
  "orders/updateStatus",
  async ({ id, status, milestone, completionPercentage, note }, { rejectWithValue }) => {
    try {
      const payload = { status, milestone, completionPercentage, note };
      let res = await fetch(`${API_BASE}/admin/${id}/status`, {
        method: "PATCH",
        headers: getAuthHeaders(),
        body: JSON.stringify(payload),
      });

      // Fallback to PUT /admin/:id if PATCH is not permitted by router
      if (!res.ok && (res.status === 404 || res.status === 405)) {
        res = await fetch(`${API_BASE}/admin/${id}`, {
          method: "PUT",
          headers: getAuthHeaders(),
          body: JSON.stringify(payload),
        });
      }

      const data = await res.json();
      if (!res.ok) {
        return rejectWithValue(data?.message || "Failed to update order status");
      }
      return data?.order || data?.data || data;
    } catch (err) {
      return rejectWithValue(err.message || "Network error updating order status");
    }
  }
);

// Update payment status & collected amount
export const updatePaymentStatus = createAsyncThunk(
  "orders/updatePayment",
  async ({ id, paymentStatus, paidAmount }, { rejectWithValue }) => {
    try {
      const res = await fetch(`${API_BASE}/admin/${id}/payment`, {
        method: "PATCH",
        headers: getAuthHeaders(),
        body: JSON.stringify({
          paymentStatus,
          paidAmount: Number(paidAmount),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        return rejectWithValue(data?.message || "Failed to update payment");
      }
      return data?.order || data?.data || data;
    } catch (err) {
      return rejectWithValue(err.message || "Network error updating payment");
    }
  }
);

// Assign Project Manager & Lead Engineer
export const assignProjectManager = createAsyncThunk(
  "orders/assignManagement",
  async ({ id, projectManager, leadEngineer }, { rejectWithValue }) => {
    try {
      const res = await fetch(`${API_BASE}/admin/${id}/assign`, {
        method: "PATCH",
        headers: getAuthHeaders(),
        body: JSON.stringify({ projectManager, leadEngineer }),
      });
      const data = await res.json();
      if (!res.ok) {
        return rejectWithValue(data?.message || "Failed to assign project team");
      }
      return data?.order || data?.data || data;
    } catch (err) {
      return rejectWithValue(err.message || "Network error assigning management");
    }
  }
);

// Add Internal Engineering Log Note
export const addOrderNote = createAsyncThunk(
  "orders/addNote",
  async ({ id, text, author = "Admin" }, { rejectWithValue }) => {
    try {
      const res = await fetch(`${API_BASE}/admin/${id}/notes`, {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({ text, author }),
      });
      const data = await res.json();
      if (!res.ok) {
        return rejectWithValue(data?.message || "Failed to add note");
      }
      return data?.order || data?.data || data;
    } catch (err) {
      return rejectWithValue(err.message || "Network error adding note");
    }
  }
);

// Delete order record
export const deleteOrder = createAsyncThunk(
  "orders/delete",
  async (id, { rejectWithValue }) => {
    try {
      const res = await fetch(`${API_BASE}/admin/${id}`, {
        method: "DELETE",
        headers: getAuthHeaders(),
      });
      const data = await res.json();
      if (!res.ok) {
        return rejectWithValue(data?.message || "Failed to delete order");
      }
      return id;
    } catch (err) {
      return rejectWithValue(err.message || "Network error deleting order");
    }
  }
);

// Export Orders to CSV
export const exportOrdersCsv = createAsyncThunk(
  "orders/exportCsv",
  async (_, { rejectWithValue }) => {
    try {
      const res = await fetch(`${API_BASE}/admin/export-csv`, {
        method: "GET",
        headers: getAuthHeaders(),
      });
      if (!res.ok) {
        return rejectWithValue("Failed to download CSV export");
      }
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute(
        "download",
        `the-maple-orders-${new Date().toISOString().split("T")[0]}.csv`
      );
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      return true;
    } catch (err) {
      return rejectWithValue(err.message || "Network error exporting CSV");
    }
  }
);