import { useState, useEffect, useCallback } from 'react';
import { toast } from 'react-toastify';
import {
  getAllProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  toggleProductStatus,
} from '../utils/api/PoductApi';

export const useProducts = (storeId) => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await getAllProducts(storeId);
      // Support both {data:[]} and [] response shapes
      setProducts(res.data?.data ?? res.data ?? []);
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to load products');
      // Fallback to empty so UI doesn't crash
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, [storeId]);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  const addProduct = useCallback(async (data) => {
    try {
      const res = await createProduct(data);
      const created = res.data?.data ?? res.data;
      setProducts((prev) => [created, ...prev]);
      toast.success(`Product "${created.name}" created!`);
      return { success: true, data: created };
    } catch (err) {
      const msg = err?.response?.data?.message || 'Failed to create product';
      toast.error(msg);
      return { success: false, error: msg };
    }
  }, []);

  const editProduct = useCallback(async (productId, data) => {
    try {
      const res = await updateProduct(productId, data);
      const updated = res.data?.data ?? res.data;
      setProducts((prev) =>
        prev.map((p) => (p.id === productId ? updated : p))
      );
      toast.success(`Product "${updated.name}" updated!`);
      return { success: true, data: updated };
    } catch (err) {
      const msg = err?.response?.data?.message || 'Failed to update product';
      toast.error(msg);
      return { success: false, error: msg };
    }
  }, []);

  const removeProduct = useCallback(async (productId) => {
    try {
      await deleteProduct(productId);
      setProducts((prev) => prev.filter((p) => p.id !== productId));
      toast.success('Product deleted');
      return { success: true };
    } catch (err) {
      const msg = err?.response?.data?.message || 'Failed to delete product';
      toast.error(msg);
      return { success: false, error: msg };
    }
  }, []);

  const toggleStatus = useCallback(async (productId) => {
    try {
      const res = await toggleProductStatus(productId);
      const updated = res.data?.data ?? res.data;
      setProducts((prev) =>
        prev.map((p) => (p.id === productId ? { ...p, ...updated } : p))
      );
      toast.info(`Product ${updated.active ? 'activated' : 'deactivated'}`);
      return { success: true };
    } catch (err) {
      const msg = err?.response?.data?.message || 'Failed to toggle status';
      toast.error(msg);
      return { success: false, error: msg };
    }
  }, []);

  return {
    products,
    loading,
    error,
    refetch: fetchProducts,
    addProduct,
    editProduct,
    removeProduct,
    toggleStatus,
  };
};