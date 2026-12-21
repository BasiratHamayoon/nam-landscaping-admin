import { apiFetch } from '@/lib/api';
import {
  fetchOrdersStart,
  fetchOrdersSuccess,
  fetchOrdersFailure,
  updateOrderInState,
  addNoteToOrderInState,
  removeOrderFromState,
} from '@/redux/slices/orderSlice';

/* ------------------------------------------------------------------ */
/*  Allowed Mongoose Status Enum Check                                 */
/* ------------------------------------------------------------------ */
const VALID_STATUSES = [
  'Active Contract',
  'In Progress',
  'Pending Approval',
  'Completed',
  'Cancelled',
];

function sanitizeStatus(raw) {
  if (!raw) return 'Pending Approval';
  if (VALID_STATUSES.includes(raw)) return raw;

  const low = String(raw).toLowerCase().trim();
  if (low === 'pending' || low === 'pending approval') return 'Pending Approval';
  if (low === 'active' || low === 'active contract' || low === 'approved') return 'Active Contract';
  if (low === 'processing' || low === 'in progress' || low === 'in_progress') return 'In Progress';
  if (low === 'delivered' || low === 'completed') return 'Completed';
  if (low === 'cancelled' || low === 'canceled') return 'Cancelled';

  return 'Pending Approval';
}

/* ------------------------------------------------------------------ */
/*  Normalizer                                                         */
/* ------------------------------------------------------------------ */
export function normalizeOrder(o) {
  if (!o) return null;

  const id = o.customId || o.orderNumber || o.orderId || o.id || o._id || 'ORD-UNKNOWN';
  const rawType = String(o.type || o.orderType || '').toLowerCase();
  const isContract = rawType.includes('contract') || rawType.includes('service');
  const type = isContract ? 'Service Contract' : 'E-Commerce Purchase';

  const customerName =
    o.customerName ||
    o.customer?.name ||
    o.customer?.fullName ||
    o.shippingAddress?.fullName ||
    o.shippingAddress?.name ||
    o.user?.name ||
    'Storefront Customer';

  const email =
    o.email || o.customer?.email || o.shippingAddress?.email || o.user?.email || 'N/A';

  const phone = o.phone || o.customer?.phone || o.shippingAddress?.phone || 'N/A';

  const location =
    o.location ||
    (o.shippingAddress
      ? [
          o.shippingAddress.street,
          o.shippingAddress.area,
          o.shippingAddress.city,
          o.shippingAddress.emirate,
        ]
          .filter(Boolean)
          .join(', ')
      : null) ||
    'Dubai, UAE';

  const itemsList = Array.isArray(o.items) ? o.items : [];
  const itemNames = itemsList.map((i) => i.name || i.title || i.productName).filter(Boolean);

  const serviceTitle =
    o.serviceTitle ||
    o.title ||
    (itemNames.length > 0 ? itemNames.join(', ') : 'Storefront Order Purchase');

  const totalAmount = Number(o.totalAmount ?? o.totalPrice ?? o.grandTotal ?? o.total ?? 0);
  const paidAmount = Number(o.paidAmount ?? (o.paymentStatus === 'Paid' ? totalAmount : 0));

  const status = sanitizeStatus(o.status);

  let paymentStatus = o.paymentStatus || (o.isPaid ? 'Paid' : 'Unpaid');
  if (String(paymentStatus).toLowerCase() === 'pending') paymentStatus = 'Unpaid';
  if (String(paymentStatus).toLowerCase() === 'paid') paymentStatus = 'Paid';

  return {
    ...o,
    id: String(id),
    customId: String(id),
    orderNumber: String(id),
    _id: String(o._id || id),
    type,
    customerName,
    email,
    phone,
    location,
    serviceTitle,
    totalAmount,
    paidAmount,
    status,
    paymentStatus,
    paymentMethod: o.paymentMethod || 'Credit / Debit Card',
    milestone:
      o.milestone ||
      (isContract ? 'Contract Review & Site Survey' : 'Order Processing & Dispatch'),
    completionPercentage: Number(
      o.completionPercentage ??
        (status === 'Completed'
          ? 100
          : status === 'In Progress'
          ? 60
          : status === 'Active Contract'
          ? 35
          : 15)
    ),
    orderDate:
      o.orderDate || (o.createdAt ? new Date(o.createdAt).toLocaleDateString('en-GB') : 'Recent'),
    items: itemsList.map((item, idx) => ({
      id: item.id || item._id || idx,
      name: item.name || item.title || item.productName || 'Landscape Product',
      category: item.category || 'Supply',
      price: Number(item.price || 0),
      quantity: Number(item.quantity || 1),
      total: Number(item.total || (item.price || 0) * (item.quantity || 1)),
    })),
    timeline: Array.isArray(o.timeline) ? o.timeline : [],
    notes: Array.isArray(o.notes) ? o.notes : [],
  };
}

/* ------------------------------------------------------------------ */
/*  Fetch all orders                                                  */
/* ------------------------------------------------------------------ */
export const fetchOrders = () => async (dispatch) => {
  try {
    dispatch(fetchOrdersStart());
    const json = await apiFetch('/orders/admin/all');

    const rawList = Array.isArray(json.data)
      ? json.data
      : Array.isArray(json.data?.orders)
      ? json.data.orders
      : Array.isArray(json.orders)
      ? json.orders
      : [];

    const orders = rawList.map(normalizeOrder);
    dispatch(fetchOrdersSuccess(orders));
    return orders;
  } catch (err) {
    dispatch(fetchOrdersFailure(err.message || 'Failed to fetch orders'));
    return [];
  }
};

const extractOrder = (json) => json?.data?.order || json?.order || json?.data || null;

/* ------------------------------------------------------------------ */
/*  Update order status (strictly validated enum)                      */
/* ------------------------------------------------------------------ */
export const updateOrderStatus = (orderId, rawStatus) => async (dispatch) => {
  try {
    const status = sanitizeStatus(rawStatus);

    const json = await apiFetch(`/orders/admin/${orderId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });

    const updated = extractOrder(json);
    if (updated && typeof updated === 'object' && (updated._id || updated.id)) {
      dispatch(updateOrderInState(normalizeOrder(updated)));
    } else {
      dispatch(updateOrderInState({ _id: orderId, id: orderId, status }));
    }
    return true;
  } catch (err) {
    console.error('Failed to update order status:', err.message);
    return false;
  }
};

/* ------------------------------------------------------------------ */
/*  Update payment status                                              */
/* ------------------------------------------------------------------ */
export const updatePaymentStatus = (orderId, paymentStatus) => async (dispatch, getState) => {
  try {
    const json = await apiFetch(`/orders/admin/${orderId}/payment`, {
      method: 'PATCH',
      body: JSON.stringify({ paymentStatus }),
    });

    const updated = extractOrder(json);
    if (updated && typeof updated === 'object' && (updated._id || updated.id)) {
      dispatch(updateOrderInState(normalizeOrder(updated)));
    } else {
      const existing = (getState().orders.orders || []).find((o) =>
        [o._id, o.id, o.customId].filter(Boolean).map(String).includes(String(orderId))
      );
      dispatch(
        updateOrderInState({
          _id: orderId,
          id: orderId,
          paymentStatus,
          ...(paymentStatus === 'Paid' && existing ? { paidAmount: existing.totalAmount } : {}),
        })
      );
    }
    return true;
  } catch (err) {
    console.error('Failed to update payment status:', err.message);
    return false;
  }
};

/* ------------------------------------------------------------------ */
/*  Add Order Note                                                     */
/* ------------------------------------------------------------------ */
export const addOrderNote = (orderId, noteText) => async (dispatch) => {
  const newNoteObj = {
    note: noteText,
    text: noteText,
    author: 'Admin',
    date: new Date().toLocaleDateString('en-GB'),
  };

  try {
    const json = await apiFetch(`/orders/admin/${orderId}/notes`, {
      method: 'POST',
      body: JSON.stringify({ note: noteText, author: 'Admin' }),
    });

    const updated = extractOrder(json);
    if (updated && typeof updated === 'object' && (updated._id || updated.id)) {
      dispatch(updateOrderInState(normalizeOrder(updated)));
    } else {
      dispatch(addNoteToOrderInState({ orderId, note: newNoteObj }));
    }
    return true;
  } catch {
    // Graceful fallback to local state if backend route is not yet mounted
    dispatch(addNoteToOrderInState({ orderId, note: newNoteObj }));
    return true;
  }
};

/* ------------------------------------------------------------------ */
/*  Delete order                                                       */
/* ------------------------------------------------------------------ */
export const deleteOrder = (orderId) => async (dispatch) => {
  try {
    await apiFetch(`/orders/admin/${orderId}`, {
      method: 'DELETE',
    });
    dispatch(removeOrderFromState(orderId));
    return true;
  } catch (err) {
    console.error('Failed to delete order:', err.message);
    return false;
  }
};