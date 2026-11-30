import { useCallback, useEffect, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import api from "../api/axiosClient.js";
import ProductTable from "../components/ProductTable.jsx";
import useProductSearch from "../hooks/useProductSearch.js";

const LIMIT = 8;

export default function Products() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();

  const q = searchParams.get("q") || "";
  const category = searchParams.get("category") || "";
  const status = searchParams.get("status") || "";
  const rawPage = Number(searchParams.get("page") || 1);
  const page = Number.isInteger(rawPage) && rawPage >= 1 ? rawPage : 1;

  const [searchText, setSearchText] = useState(q);
  const [categories, setCategories] = useState([]);
  const [toast, setToast] = useState(location.state?.toast || "");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const {
    data: products,
    setData: setProducts,
    total,
    setTotal,
    loading,
    error,
    reload,
  } = useProductSearch({ q, category, status, page, limit: LIMIT });

  const totalPages = Math.max(1, Math.ceil(total / LIMIT));

  // Đồng bộ ô tìm kiếm khi URL thay đổi từ bên ngoài (Back/Forward)
  useEffect(() => {
    setSearchText(q);
  }, [q]);

  // Lấy danh mục từ API
  useEffect(() => {
    api
      .get("/categories")
      .then((res) => setCategories(res.data || []))
      .catch(() => {});
  }, []);

  const updateParams = useCallback(
    (updates) => {
      const next = new URLSearchParams(searchParams);
      Object.entries(updates).forEach(([key, val]) => {
        if (val === "" || val === null || val === undefined || (key === "page" && Number(val) <= 1)) {
          next.delete(key);
        } else {
          next.set(key, String(val));
        }
      });
      setSearchParams(next);
    },
    [searchParams, setSearchParams],
  );

  // Debounce 500ms cho ô tìm kiếm
  useEffect(() => {
    if (searchText === q) return;
    const timer = setTimeout(() => {
      updateParams({ q: searchText, page: 1 });
    }, 500);
    return () => clearTimeout(timer);
  }, [searchText, q, updateParams]);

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
      setTotal((prev) => Math.max(0, prev - 1));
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

        <div className="products-filters">
          <input
            type="text"
            className="filter-input"
            data-testid="search-input"
            placeholder="Tìm theo tên hoặc SKU..."
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
          />

          <select
            className="filter-select"
            data-testid="category-filter"
            value={category}
            onChange={(e) => updateParams({ category: e.target.value, page: 1 })}
          >
            <option value="">Tất cả</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>

          <select
            className="filter-select"
            data-testid="status-filter"
            value={status}
            onChange={(e) => updateParams({ status: e.target.value, page: 1 })}
          >
            <option value="">Tất cả</option>
            <option value="active">Đang phát hành</option>
            <option value="inactive">Ngừng phát hành</option>
          </select>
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
              onClick={reload}
            >
              Thử lại
            </button>
          </div>
        ) : products.length === 0 ? (
          <div className="state-box" data-testid="empty-state">
            Không có sản phẩm nào.
          </div>
        ) : (
          <>
            <ProductTable
              products={products}
              onEdit={(id) => navigate(`/products/${id}/edit`)}
              onDelete={(product) => setDeleteTarget(product)}
            />

            <div className="pagination">
              <button
                type="button"
                className="action-button"
                data-testid="page-prev"
                disabled={page <= 1}
                onClick={() => updateParams({ page: page - 1 })}
              >
                Trước
              </button>
              <span className="page-current" data-testid="page-current">
                {page} / {totalPages}
              </span>
              <button
                type="button"
                className="action-button"
                data-testid="page-next"
                disabled={page >= totalPages}
                onClick={() => updateParams({ page: page + 1 })}
              >
                Sau
              </button>
            </div>
          </>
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
