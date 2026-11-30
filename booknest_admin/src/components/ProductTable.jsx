import ProductRow from './ProductRow.jsx';

// Bảng danh sách sản phẩm gồm 7 cột
export default function ProductTable({ products, onDelete }) {
  return (
    <table data-testid="product-table" className="table">
      <thead>
        <tr>
          <th>Tên</th>
          <th>SKU</th>
          <th>Danh mục</th>
          <th>Giá</th>
          <th>Tồn kho</th>
          <th>Trạng thái</th>
          <th>Thao tác</th>
        </tr>
      </thead>
      <tbody>
        {products.map((product) => (
          <ProductRow
            key={product.id}
            product={product}
            onDelete={onDelete}
          />
        ))}
      </tbody>
    </table>
  );
}
