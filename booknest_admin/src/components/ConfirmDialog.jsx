// Modal xac nhan xoa (Bootstrap)
export default function ConfirmDialog({ product, deleting, onConfirm, onCancel }) {
  if (!product) return null;

  return (
    <div className="modal d-block confirm-box" tabIndex="-1">
      <div className="modal-dialog modal-dialog-centered">
        <div data-testid="confirm-dialog" className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title">Xác nhận xoá</h5>
          </div>
          <div className="modal-body">
            <p className="mb-0">
              Bạn có chắc muốn xoá sản phẩm <strong>{product.name}</strong> ({product.sku})?
            </p>
          </div>
          <div className="modal-footer">
            <button
              type="button"
              data-testid="confirm-no"
              className="btn btn-outline-secondary"
              onClick={onCancel}
              disabled={deleting}
            >
              Huỷ
            </button>
            <button
              type="button"
              data-testid="confirm-yes"
              className="btn btn-danger"
              onClick={onConfirm}
              disabled={deleting}
            >
              {deleting ? 'Đang xoá...' : 'Đồng ý'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
