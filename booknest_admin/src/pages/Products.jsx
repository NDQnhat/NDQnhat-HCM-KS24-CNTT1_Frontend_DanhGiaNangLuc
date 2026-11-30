import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import api from "../api/axiosClient.js";
import ProductTable from "../components/ProductTable.jsx";

export default function Products() {
  const navigate = useNavigate();
  const location = useLocation();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toast, setToast] = useState(location.state?.toast || "");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchProducts = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get("/products", { params: { page: 1, limit: 8 } });
      setProducts(res.data?.data || []);
    } catch (err) {
      setError(err.response?.data?.message || "Có lỗi xảy ra khi tải danh sách");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 3000);
    return () => clearTimeout(timer);
  }, [toast]);

  const handleConfirmDelete = async () => {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    try {
      await api.delete(`/products/${deleteTarget.id}`);
      setProducts((prev) => prev.filter((item) => item.id !== deleteTarget.id));
      setDeleteTarget(null);
      setToast("Đã xoá sản phẩm");
    } catch (err) {
      setDeleteTarget(null);
      setToast(err.response?.data?.message || "Xoá sản phẩm thất bại");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="products-page">
      <header className="app-header">
        <div className="app-header_inner">BookNest Admin</div>
      </header>

      {toast && (
        <div className="toast" data-testid="toast">
          {toast}
        </div>
      )}

      <main className="products-main">
        <div className="products-heading">
          <h1>Sản phẩm</h1>
          <button
            className="add-button"
            type="button"
            data-testid="add-button"
            onClick={() => navigate("/products/new")}
          >
            Thêm sản phẩm
          </button>
        </div>

        {loading ? (
          <div className="state-box" data-testid="loading">
            Đang tải dữ liệu...
          </div>
        ) : error ? (
          <div className="state-box error-box" data-testid="error-message">
            <p>{error}</p>
            <button
              type="button"
              className="retry-button"
              data-testid="retry-button"
              onClick={fetchProducts}
            >
              Thử lại
            </button>
          </div>
        ) : products.length === 0 ? (
          <div className="state-box" data-testid="empty-state">
            Không có sản phẩm nào.
          </div>
        ) : (
          <ProductTable
            products={products}
            onEdit={(id) => navigate(`/products/${id}/edit`)}
            onDelete={(product) => setDeleteTarget(product)}
          />
        )}
      </main>

      {deleteTarget && (
        <div className="modal-backdrop">
          <div className="confirm-dialog" data-testid="confirm-dialog">
            <h3>Xác nhận xoá</h3>
            <p>Bạn có chắc chắn muốn xoá sản phẩm "{deleteTarget.name}"?</p>
            <div className="confirm-actions">
              <button
                type="button"
                className="action-button"
                data-testid="confirm-no"
                disabled={deleting}
                onClick={() => setDeleteTarget(null)}
              >
                Huỷ
              </button>
              <button
                type="button"
                className="action-button action-button-delete"
                data-testid="confirm-yes"
                disabled={deleting}
                onClick={handleConfirmDelete}
              >
                {deleting ? "Đang xoá..." : "Đồng ý"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
