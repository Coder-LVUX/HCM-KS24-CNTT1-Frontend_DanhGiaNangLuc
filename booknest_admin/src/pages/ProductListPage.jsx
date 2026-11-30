import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import api from '../api/axiosClient.js';
import ProductTable from '../components/ProductTable.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';

export default function ProductListPage() {
  const location = useLocation();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  const [productToDelete, setProductToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState(location.state?.toast || '');

  // Tai danh sach san pham tu API
  useEffect(() => {
    let cancelled = false;

    async function loadProducts() {
      setLoading(true);
      setError('');
      try {
        const res = await api.get('/products', {
          params: { page: 1, limit: 8 },
        });
        if (!cancelled) {
          setProducts(res.data.data || []);
        }
      } catch (err) {
        if (!cancelled) {
          const msg = err.response?.data?.message || err.message || 'Không thể tải danh sách sản phẩm';
          setError(msg);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadProducts();
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(''), 3000);
    return () => clearTimeout(timer);
  }, [toast]);

  async function handleConfirmDelete() {
    if (!productToDelete || deleting) return;
    setDeleting(true);
    try {
      await api.delete(`/products/${productToDelete.id}`);
      setProducts((prev) => prev.filter((item) => item.id !== productToDelete.id));
      setProductToDelete(null);
      setToast('Đã xoá sản phẩm');
    } catch (err) {
      const msg = err.response?.data?.message || 'Xoá sản phẩm thất bại';
      setError(msg);
      setProductToDelete(null);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <section>
      <div className="top-bar">
        <h1>Sản phẩm</h1>
        {/* Nut them san pham (Bootstrap) */}
        <Link to="/products/new" data-testid="add-button" className="btn btn-danger">
          Thêm sản phẩm
        </Link>
      </div>

      {toast && (
        <div data-testid="toast" className="toast">
          {toast}
        </div>
      )}

      {loading && (
        <div data-testid="loading" className="box state">
          Đang tải danh sách sản phẩm...
        </div>
      )}

      {!loading && error && (
        <div data-testid="error-message" className="box state err">
          <p>{error}</p>
          <button
            type="button"
            data-testid="retry-button"
            className="btn btn-outline-secondary"
            onClick={() => setReloadKey((k) => k + 1)}
          >
            Thử lại
          </button>
        </div>
      )}

      {!loading && !error && products.length === 0 && (
        <div data-testid="empty-state" className="box state">
          Chưa có sản phẩm nào.
        </div>
      )}

      {!loading && !error && products.length > 0 && (
        <div className="box">
          <ProductTable products={products} onDelete={setProductToDelete} />
        </div>
      )}

      <ConfirmDialog
        product={productToDelete}
        deleting={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setProductToDelete(null)}
      />
    </section>
  );
}
