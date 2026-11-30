import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../api/axiosClient.js';

const initialForm = {
  name: '',
  sku: '',
  category: '',
  price: '',
  stock: '',
  status: 'active',
};

function validateForm(values) {
  const errors = {};
  const trimmedName = values.name.trim();

  if (trimmedName.length < 3 || trimmedName.length > 100) {
    errors.name = 'Tên sản phẩm phải từ 3 đến 100 ký tự';
  }

  if (!/^[A-Z]{2}-\d{5}$/.test(values.sku.trim())) {
    errors.sku = 'SKU phải đúng dạng AB-12345 (2 chữ in hoa, dấu gạch ngang, 5 chữ số)';
  }

  if (!values.category) {
    errors.category = 'Vui lòng chọn danh mục';
  }

  const priceNum = Number(values.price);
  if (values.price === '' || Number.isNaN(priceNum) || priceNum <= 0) {
    errors.price = 'Giá phải là số lớn hơn 0';
  }

  const stockNum = Number(values.stock);
  if (values.stock === '' || !Number.isInteger(stockNum) || stockNum < 0) {
    errors.stock = 'Tồn kho phải là số nguyên không âm';
  }

  return errors;
}

export default function ProductFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState(initialForm);
  const [categories, setCategories] = useState([]);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(isEdit);
  const [loadError, setLoadError] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function loadCategories() {
      try {
        const res = await api.get('/categories');
        if (!cancelled) {
          setCategories(res.data || []);
        }
      } catch {
        // Bo qua loi tai danh muc
      }
    }

    loadCategories();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!isEdit) return;
    let cancelled = false;

    async function loadProduct() {
      setLoading(true);
      setLoadError('');
      try {
        const res = await api.get(`/products/${id}`);
        if (!cancelled) {
          const p = res.data;
          setForm({
            name: p.name ?? '',
            sku: p.sku ?? '',
            category: p.category ?? '',
            price: String(p.price ?? ''),
            stock: String(p.stock ?? ''),
            status: p.status || 'active',
          });
        }
      } catch (err) {
        if (!cancelled) {
          if (err.response?.status === 404) {
            setLoadError('Không tìm thấy sản phẩm');
          } else {
            setLoadError(err.response?.data?.message || 'Không thể tải thông tin sản phẩm');
          }
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadProduct();
    return () => {
      cancelled = true;
    };
  }, [id, isEdit]);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (submitting) return;

    const validationErrors = validateForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSubmitting(true);
    setSubmitError('');

    const payload = {
      name: form.name.trim(),
      sku: form.sku.trim(),
      category: form.category,
      price: Number(form.price),
      stock: Number(form.stock),
      status: form.status,
    };

    try {
      if (isEdit) {
        await api.put(`/products/${id}`, payload);
        navigate('/products', { state: { toast: 'Đã cập nhật sản phẩm' } });
      } else {
        await api.post('/products', payload);
        navigate('/products', { state: { toast: 'Đã thêm sản phẩm' } });
      }
    } catch (err) {
      const status = err.response?.status;
      const data = err.response?.data;
      if ((status === 409 || status === 400) && data?.field) {
        setErrors((prev) => ({ ...prev, [data.field]: data.message }));
      } else if (status === 404) {
        setSubmitError('Không tìm thấy sản phẩm');
      } else {
        setSubmitError(data?.message || 'Lưu sản phẩm thất bại');
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section>
      <div className="top-bar">
        <h1>{isEdit ? 'Sửa sản phẩm' : 'Thêm sản phẩm'}</h1>
        {/* Nut quay lai (Bootstrap) */}
        <Link to="/products" className="btn btn-outline-secondary">
          Quay lại
        </Link>
      </div>

      {loading && (
        <div data-testid="loading" className="box state">
          Đang tải thông tin sản phẩm...
        </div>
      )}

      {!loading && loadError && (
        <div data-testid="error-message" className="box state err">
          <p>{loadError}</p>
        </div>
      )}

      {!loading && !loadError && (
        // Form them/sua san pham (Bootstrap)
        <form
          data-testid="product-form"
          className="card p-4"
          style={{ maxWidth: '600px' }}
          onSubmit={handleSubmit}
          noValidate
        >
          {submitError && (
            <div data-testid="error-message" className="alert alert-danger">
              {submitError}
            </div>
          )}

          <div className="mb-3">
            <label htmlFor="field-name" className="form-label">Tên sản phẩm</label>
            <input
              id="field-name"
              name="name"
              type="text"
              className="form-control"
              value={form.name}
              onChange={handleChange}
              placeholder="Ví dụ: Tiểu thuyết Mùa Gió Chướng"
            />
            {errors.name && (
              <p data-testid="field-error-name" className="text-danger small mt-1 mb-0">
                {errors.name}
              </p>
            )}
          </div>

          <div className="mb-3">
            <label htmlFor="field-sku" className="form-label">SKU</label>
            <input
              id="field-sku"
              name="sku"
              type="text"
              className="form-control"
              value={form.sku}
              onChange={handleChange}
              placeholder="AB-12345"
            />
            {errors.sku && (
              <p data-testid="field-error-sku" className="text-danger small mt-1 mb-0">
                {errors.sku}
              </p>
            )}
          </div>

          <div className="mb-3">
            <label htmlFor="field-category" className="form-label">Danh mục</label>
            <select
              id="field-category"
              name="category"
              className="form-select"
              value={form.category}
              onChange={handleChange}
            >
              <option value="">-- Chọn danh mục --</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
            {errors.category && (
              <p data-testid="field-error-category" className="text-danger small mt-1 mb-0">
                {errors.category}
              </p>
            )}
          </div>

          <div className="row">
            <div className="col-md-6 mb-3">
              <label htmlFor="field-price" className="form-label">Giá (₫)</label>
              <input
                id="field-price"
                name="price"
                type="number"
                className="form-control"
                value={form.price}
                onChange={handleChange}
                placeholder="135000"
              />
              {errors.price && (
                <p data-testid="field-error-price" className="text-danger small mt-1 mb-0">
                  {errors.price}
                </p>
              )}
            </div>

            <div className="col-md-6 mb-3">
              <label htmlFor="field-stock" className="form-label">Tồn kho</label>
              <input
                id="field-stock"
                name="stock"
                type="number"
                className="form-control"
                value={form.stock}
                onChange={handleChange}
                placeholder="10"
              />
              {errors.stock && (
                <p data-testid="field-error-stock" className="text-danger small mt-1 mb-0">
                  {errors.stock}
                </p>
              )}
            </div>
          </div>

          <div className="mb-3">
            <label htmlFor="field-status" className="form-label">Trạng thái</label>
            <select
              id="field-status"
              name="status"
              className="form-select"
              value={form.status}
              onChange={handleChange}
            >
              <option value="active">Đang phát hành</option>
              <option value="inactive">Ngừng phát hành</option>
            </select>
          </div>

          <div className="mt-2">
            <button
              type="submit"
              data-testid="submit-button"
              className="btn btn-danger"
              disabled={submitting}
            >
              {submitting ? 'Đang lưu...' : 'Lưu'}
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
