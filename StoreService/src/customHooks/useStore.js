import { useState, useEffect, useCallback } from 'react';
import { toast } from 'react-toastify';
import { getMyStore, createStore, updateStore } from '../utils/api/StoreApi';

export const useMyStore = () => {
    const [store, setStore] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchStore = useCallback(async () => {
        try {
            setLoading(true);
            const res = await getMyStore();
            setStore(res.data?.data ?? res.data);
        } catch (err) {
            if (err?.response?.status === 404) {
                setStore(null); // No store yet – prompt creation
            } else {
                setError(err?.response?.data?.message || 'Failed to load store');
            }
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { fetchStore(); }, [fetchStore]);

    const create = useCallback(async (data) => {
        try {
            const res = await createStore(data);
            setStore(res.data?.data ?? res.data);
            toast.success('Store created!');
            return { success: true };
        } catch (err) {
            toast.error(err?.response?.data?.message || 'Failed to create store');
            return { success: false };
        }
    }, []);

    const update = useCallback(async (storeId, data) => {
        try {
            const res = await updateStore(storeId, data);
            setStore(res.data?.data ?? res.data);
            toast.success('Store updated!');
            return { success: true };
        } catch (err) {
            toast.error(err?.response?.data?.message || 'Failed to update store');
            return { success: false };
        }
    }, []);

    return { store, loading, error, refetch: fetchStore, create, update };
};