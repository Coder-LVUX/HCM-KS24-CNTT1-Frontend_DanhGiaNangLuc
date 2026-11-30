import { Link } from 'react-router-dom';
import { formatPrice, getCategoryName } from '../utils/format.js';

// Hiển thị một dòng sản phẩm trong bảng
export default function ProductRow({ product, onDelete }) {
  const isActive = product.status === 'active';

  return (
    <tr data-testid="product-row">
      <td data-label="Tên" className="name-col" title={product.name}>
        {product.name}
      </td>
      <td data-label="SKU">{product.sku}</td>
      <td data-label="Danh mục">{getCategoryName(product.category)}</td>
      <td data-label="Giá">{formatPrice(product.price)}</td>
      <td data-label="Tồn kho">
        {product.stock === 0 ? (
          <span className="out-stock">Hết sách</span>
        ) : (
          product.stock
        )}
      </td>
      <td data-label="Trạng thái">
        <span
          data-testid="product-status"
          className={`badge ${isActive ? 'badge-on' : 'badge-off'}`}
        >
          {isActive ? 'Đang phát hành' : 'Ngừng phát hành'}
        </span>
      </td>
      <td data-label="Thao tác">
        {/* Nut sua, xoa (Bootstrap) */}
        <div className="actions">
          <Link
            to={`/products/${product.id}/edit`}
            data-testid="edit-button"
            className="btn btn-sm btn-outline-secondary"
          >
            Sửa
          </Link>
          <button
            type="button"
            data-testid="delete-button"
            className="btn btn-sm btn-outline-danger"
            onClick={() => onDelete && onDelete(product)}
          >
            Xoá
          </button>
        </div>
      </td>
    </tr>
  );
}
