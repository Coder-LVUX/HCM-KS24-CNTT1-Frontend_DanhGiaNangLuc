import { useEffect, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import api from '../api/axiosClient.js';
import ProductTable from '../components/ProductTable.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import useDebounce from '../hooks/useDebounce.js';
import useProductSearch from '../hooks/useProductSearch.js';

const LIMIT = 8;

// Lay so trang tu URL
function parsePage(value) {
  const num = Number(value);
  return Number.isInteger(num) && num >= 1 ? num : 1;
}

export default function ProductListPage() {
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();

  const qFromUrl = searchParams.get('q') || '';
  const category = searchParams.get('category') || '';
  const status = searchParams.get('status') || '';
  const page = parsePage(searchParams.get('page'));

  const [searchText, setSearchText] = useState(qFromUrl);
  const debouncedSearch = useDebounce(searchText, 500);

  const [categories, setCategories] = useState([]);
  const [reloadKey, setReloadKey] = useState(0);
  const [productToDelete, setProductToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const [toast, setToast] = useState(location.state?.toast || '');

  // Tai danh muc cho bo loc
  useEffect(() => {
    let cancelled = false;
    async function loadCategories() {
      try {
        const res = await api.get('/categories');
        if (!cancelled) {
          setCategories(res.data || []);
        }
      } catch {
        // Bo qua neu loi tai danh muc
      }
    }
    loadCategories();
    return () => {
      cancelled = true;
    };
  }, []);

  // Dong bo o tim kiem khi Back/Forward
  useEffect(() => {
    setSearchText(qFromUrl);
  }, [qFromUrl]);

  // Cap nhat URL sau debounce 500ms
  useEffect(() => {
    const trimmed = debouncedSearch.trim();
    if (debouncedSearch === searchText && trimmed !== qFromUrl) {
      updateUrlParams({ q: trimmed, category, status, page: 1 });
    }
  }, [debouncedSearch]);

  function updateUrlParams(next) {
    const params = {};
    if (next.q) params.q = next.q;
    if (next.category) params.category = next.category;
    if (next.status) params.status = next.status;
    if (next.page && next.page > 1) params.page = String(next.page);
    setSearchParams(params);
  }

  // Goi API theo URL
  const { data: products, total, loading, error } = useProductSearch(
    {
      q: qFromUrl.trim() || undefined,
      category: category || undefined,
      status: status || undefined,
      page,
      limit: LIMIT,
    },
    reloadKey,
  );

  const totalPages = Math.max(1, Math.ceil(total / LIMIT));

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(''), 3000);
    return () => clearTimeout(timer);
  }, [toast]);

  function handleCategoryChange(e) {
    updateUrlParams({ q: qFromUrl, category: e.target.value, status, page: 1 });
  }

  function handleStatusChange(e) {
    updateUrlParams({ q: qFromUrl, category, status: e.target.value, page: 1 });
  }

  function handlePageChange(nextPage) {
    if (nextPage < 1 || nextPage > totalPages) return;
    updateUrlParams({ q: qFromUrl, category, status, page: nextPage });
  }

  async function handleConfirmDelete() {
    if (!productToDelete || deleting) return;
    setDeleting(true);
    setDeleteError('');
    try {
      await api.delete(`/products/${productToDelete.id}`);
      setProductToDelete(null);
      setToast('Đã xoá sản phẩm');
      setReloadKey((k) => k + 1);
    } catch (err) {
      const msg = err.response?.data?.message || 'Xoá sản phẩm thất bại';
      setDeleteError(msg);
      setProductToDelete(null);
    } finally {
      setDeleting(false);
    }
  }

  const displayError = error || deleteError;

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

      <div className="filters">
        <select
          data-testid="status-filter"
          className="select"
          value={status}
          onChange={handleStatusChange}
        >
          <option value="">Tất cả trạng thái</option>
          <option value="active">Đang phát hành</option>
          <option value="inactive">Ngừng phát hành</option>
        </select>

        <select
          data-testid="category-filter"
          className="select"
          value={category}
          onChange={handleCategoryChange}
        >
          <option value="">Tất cả danh mục</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>

        <input
          type="text"
          data-testid="search-input"
          className="search"
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          placeholder="Tìm theo tên hoặc SKU..."
        />
      </div>

      {loading && (
        <div data-testid="loading" className="box state">
          Đang tải danh sách sản phẩm...
        </div>
      )}

      {!loading && displayError && (
        <div data-testid="error-message" className="box state err">
          <p>{displayError}</p>
          <button
            type="button"
            data-testid="retry-button"
            className="btn btn-outline-secondary"
            onClick={() => {
              setDeleteError('');
              setReloadKey((k) => k + 1);
            }}
          >
            Thử lại
          </button>
        </div>
      )}

      {!loading && !displayError && products.length === 0 && (
        <div data-testid="empty-state" className="box state">
          Chưa có sản phẩm nào.
        </div>
      )}

      {!loading && !displayError && products.length > 0 && (
        <>
          <div className="box">
            <ProductTable products={products} onDelete={setProductToDelete} />
          </div>

          {/* Phan trang (Bootstrap) */}
          <nav data-testid="pagination" className="mt-3 d-flex justify-content-center">
            <ul className="pagination mb-0">
              <li className={`page-item ${page <= 1 ? 'disabled' : ''}`}>
                <button
                  type="button"
                  data-testid="page-prev"
                  className="page-link"
                  disabled={page <= 1}
                  onClick={() => handlePageChange(page - 1)}
                >
                  Trước
                </button>
              </li>
              <li className="page-item disabled">
                <span data-testid="page-current" className="page-link text-dark">
                  {page} / {totalPages}
                </span>
              </li>
              <li className={`page-item ${page >= totalPages ? 'disabled' : ''}`}>
                <button
                  type="button"
                  data-testid="page-next"
                  className="page-link"
                  disabled={page >= totalPages}
                  onClick={() => handlePageChange(page + 1)}
                >
                  Sau
                </button>
              </li>
            </ul>
          </nav>
        </>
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
