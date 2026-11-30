import { categoryNames } from '../data/sample.js';

// Định dạng giá tiền theo kiểu Việt Nam, ví dụ 135000 -> "135.000 ₫"
export function formatPrice(price) {
  return `${Number(price).toLocaleString('vi-VN')} ₫`;
}

// Lấy tên hiển thị của danh mục theo id
export function getCategoryName(categoryId) {
  return categoryNames[categoryId] || categoryId;
}
