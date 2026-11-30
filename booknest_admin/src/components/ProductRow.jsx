const defaultCategoryNames = {
  novel: "Văn học",
  comic: "Truyện tranh",
  skill: "Kỹ năng",
  science: "Khoa học",
  kids: "Thiếu nhi",
};

const formatPrice = (price) => `${Number(price).toLocaleString("vi-VN")} ₫`;

export default function ProductRow({ product, onEdit, onDelete }) {
  const isActive = product.status === "active";

  return (
    <tr data-testid="product-row">
      <td data-label="Tên" className="product-name">
        {product.name}
      </td>
      <td data-label="SKU">{product.sku}</td>
      <td data-label="Danh mục">{defaultCategoryNames[product.category] ?? product.category}</td>
      <td data-label="Giá">{formatPrice(product.price)}</td>
      <td data-label="Tồn kho">
        {product.stock === 0 ? <span className="out-of-stock">Hết sách</span> : product.stock}
      </td>
      <td data-label="Trạng thái">
        <span
          className={`status-badge ${isActive ? "status-badge-active" : "status-badge-inactive"}`}
          data-testid="product-status"
        >
          {isActive ? "Đang phát hành" : "Ngừng phát hành"}
        </span>
      </td>
      <td data-label="Thao tác">
        <div className="product-actions">
          <button
            className="action-button"
            type="button"
            data-testid="edit-button"
            aria-label={`Sửa ${product.name}`}
            onClick={() => onEdit && onEdit(product.id)}
          >
            Sửa
          </button>
          <button
            className="action-button action-button-delete"
            type="button"
            data-testid="delete-button"
            aria-label={`Xoá ${product.name}`}
            onClick={() => onDelete && onDelete(product)}
          >
            Xoá
          </button>
        </div>
      </td>
    </tr>
  );
}
