import { useState, useEffect, useCallback } from 'react';
import { toast } from 'react-toastify';
import {
    getOrdersByStore,
    getOrderById,
    acceptOrder,
    rejectOrder,
    packOrder,
    shipOrder,
    deliverOrder,
    cancelOrder,
    getOrderStats,
} from '../utils/api/OrderApi';

export const useOrders = (storeId) => {
    const [orders, setOrders] = useState([]);
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchOrders = useCallback(async (params = {}) => {
        try {
            setLoading(true);
            setError(null);
            const res = await getOrdersByStore(storeId, params);
            setOrders(res.data?.data ?? res.data ?? []);
        } catch (err) {
            setError(err?.response?.data?.message || 'Failed to load orders');
            setOrders([]);
        } finally {
            setLoading(false);
        }
    }, [storeId]);

    const fetchStats = useCallback(async () => {
        try {
            const res = await getOrderStats(storeId);
            setStats(res.data?.data ?? res.data);
        } catch (err) {
            // non-critical
        }
    }, [storeId]);

    useEffect(() => {
        fetchOrders();
        fetchStats();
    }, [fetchOrders, fetchStats]);

    const updateOrderState = (orderId, updatedOrder) => {
        setOrders((prev) =>
            prev.map((o) => (o.id === orderId || o.orderId === orderId ? { ...o, ...updatedOrder } : o))
        );
    };

    const accept = useCallback(async (orderId) => {
        try {
            const res = await acceptOrder(orderId);
            const updated = res.data?.data ?? res.data;
            updateOrderState(orderId, updated);
            toast.success('Order accepted successfully');
            return { success: true };
        } catch (err) {
            toast.error(err?.response?.data?.message || 'Failed to accept order');
            return { success: false };
        }
    }, []);

    const reject = useCallback(async (orderId, reason) => {
        try {
            const res = await rejectOrder(orderId, reason);
            const updated = res.data?.data ?? res.data;
            updateOrderState(orderId, updated);
            toast.warn('Order rejected');
            return { success: true };
        } catch (err) {
            toast.error(err?.response?.data?.message || 'Failed to reject order');
            return { success: false };
        }
    }, []);

    const pack = useCallback(async (orderId) => {
        try {
            const res = await packOrder(orderId);
            const updated = res.data?.data ?? res.data;
            updateOrderState(orderId, updated);
            toast.success('Order marked as packed');
            return { success: true };
        } catch (err) {
            toast.error(err?.response?.data?.message || 'Failed to pack order');
            return { success: false };
        }
    }, []);

    const ship = useCallback(async (orderId) => {
        try {
            const res = await shipOrder(orderId);
            const updated = res.data?.data ?? res.data;
            updateOrderState(orderId, updated);
            toast.success('Order marked as shipped');
            return { success: true };
        } catch (err) {
            toast.error(err?.response?.data?.message || 'Failed to ship order');
            return { success: false };
        }
    }, []);

    const deliver = useCallback(async (orderId) => {
        try {
            const res = await deliverOrder(orderId);
            const updated = res.data?.data ?? res.data;
            updateOrderState(orderId, updated);
            toast.success('Order marked as delivered');
            return { success: true };
        } catch (err) {
            toast.error(err?.response?.data?.message || 'Failed to deliver order');
            return { success: false };
        }
    }, []);

    const cancel = useCallback(async (orderId, reason) => {
        try {
            const res = await cancelOrder(orderId, reason);
            const updated = res.data?.data ?? res.data;
            updateOrderState(orderId, updated);
            toast.warn('Order cancelled');
            return { success: true };
        } catch (err) {
            toast.error(err?.response?.data?.message || 'Failed to cancel order');
            return { success: false };
        }
    }, []);

    return {
        orders,
        stats,
        loading,
        error,
        refetch: fetchOrders,
        accept,
        reject,
        pack,
        ship,
        deliver,
        cancel,
    };
};

export const useSingleOrder = (orderId) => {
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchOrder = useCallback(async () => {
        if (!orderId) return;
        try {
            setLoading(true);
            setError(null);
            const res = await getOrderById(orderId);
            setOrder(res.data?.data ?? res.data);
        } catch (err) {
            setError(err?.response?.data?.message || 'Order not found');
        } finally {
            setLoading(false);
        }
    }, [orderId]);

    useEffect(() => { fetchOrder(); }, [fetchOrder]);

    return { order, loading, error, refetch: fetchOrder, setOrder };
};