import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../api/axiosClient.js";

const SKU_REGEX = /^[A-Z]{2}-\d{5}$/;

export default function ProductForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    sku: "",
    category: "",
    price: "",
    stock: "",
    status: "active",
  });
  const [categories, setCategories] = useState([]);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(isEdit);
  const [pageError, setPageError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const submittingRef = useRef(false);

  useEffect(() => {
    let cancelled = false;

    const loadData = async () => {
      try {
        const catRes = await api.get("/categories");
        if (!cancelled) {
          setCategories(catRes.data || []);
        }
      } catch {
        // Ignore if categories fail; user can still see empty select
      }

      if (!isEdit) {
        setLoading(false);
        return;
      }

      setLoading(true);
      setPageError("");
      try {
        const res = await api.get(`/products/${id}`);
        if (!cancelled) {
          const p = res.data;
          setForm({
            name: p.name ?? "",
            sku: p.sku ?? "",
            category: p.category ?? "",
            price: p.price !== undefined ? String(p.price) : "",
            stock: p.stock !== undefined ? String(p.stock) : "",
            status: p.status || "active",
          });
        }
      } catch (err) {
        if (!cancelled) {
          if (err.response?.status === 404) {
            setPageError("Không tìm thấy sản phẩm");
          } else {
            setPageError(err.response?.data?.message || "Không thể tải thông tin sản phẩm");
          }
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadData();
    return () => {
      cancelled = true;
    };
  }, [id, isEdit]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const validate = () => {
    const nextErrors = {};
    const trimmedName = form.name.trim();

    if (!trimmedName) {
      nextErrors.name = "Vui lòng nhập tên sản phẩm";
    } else if (trimmedName.length < 3 || trimmedName.length > 100) {
      nextErrors.name = "Tên sản phẩm phải từ 3 đến 100 ký tự";
    }

    if (!form.sku) {
      nextErrors.sku = "Vui lòng nhập SKU";
    } else if (!SKU_REGEX.test(form.sku)) {
      nextErrors.sku = "SKU phải đúng dạng AB-12345 (2 chữ in hoa, dấu gạch ngang, 5 chữ số)";
    }

    if (!form.category) {
      nextErrors.category = "Vui lòng chọn danh mục";
    }

    const priceNum = Number(form.price);
    if (String(form.price).trim() === "" || Number.isNaN(priceNum) || priceNum <= 0) {
      nextErrors.price = "Giá phải là số lớn hơn 0";
    }

    const stockNum = Number(form.stock);
    if (
      String(form.stock).trim() === "" ||
      !Number.isInteger(stockNum) ||
      stockNum < 0
    ) {
      nextErrors.stock = "Tồn kho phải là số nguyên không âm";
    }

    return nextErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submittingRef.current) return;

    setSubmitError("");
    const nextErrors = validate();
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    submittingRef.current = true;
    setSubmitting(true);

    const payload = {
      name: form.name.trim(),
      sku: form.sku,
      category: form.category,
      price: Number(form.price),
      stock: Number(form.stock),
      status: form.status || "active",
    };

    try {
      if (isEdit) {
        await api.put(`/products/${id}`, payload);
        navigate("/products", { state: { toast: "Đã cập nhật sản phẩm" } });
      } else {
        await api.post("/products", payload);
        navigate("/products", { state: { toast: "Đã thêm sản phẩm" } });
      }
    } catch (err) {
      const status = err.response?.status;
      const data = err.response?.data;

      if (status === 409) {
        setErrors((prev) => ({
          ...prev,
          sku: data?.message || "SKU đã tồn tại",
        }));
      } else if (status === 404) {
        setPageError("Không tìm thấy sản phẩm");
      } else if (status === 400 && data?.field) {
        setErrors((prev) => ({
          ...prev,
          [data.field]: data.message,
        }));
      } else {
        setSubmitError(data?.message || "Có lỗi xảy ra, vui lòng thử lại");
      }
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  return (
    <div className="products-page">
      <header className="app-header">
        <div className="app-header_inner">BookNest Admin</div>
      </header>

      <main className="products-main">
        <div className="products-heading">
          <h1>{isEdit ? "Sửa sản phẩm" : "Thêm sản phẩm"}</h1>
          <button
            type="button"
            className="action-button"
            onClick={() => navigate("/products")}
          >
            Quay lại
          </button>
        </div>

        {loading ? (
          <div className="state-box" data-testid="loading">
            Đang tải dữ liệu...
          </div>
        ) : pageError ? (
          <div className="state-box error-box" data-testid="error-message">
            <p>{pageError}</p>
            <button
              type="button"
              className="action-button"
              onClick={() => navigate("/products")}
            >
              Về danh sách
            </button>
          </div>
        ) : (
          <form
            className="product-form"
            data-testid="product-form"
            onSubmit={handleSubmit}
            noValidate
          >
            {submitError && (
              <div className="error-banner" data-testid="error-message">
                {submitError}
              </div>
            )}

            <div className="form-group">
              <label htmlFor="name">Tên sản phẩm</label>
              <input
                id="name"
                name="name"
                type="text"
                value={form.name}
                onChange={handleChange}
                placeholder="Nhập tên sản phẩm"
              />
              {errors.name && (
                <p className="field-error" data-testid="field-error-name">
                  {errors.name}
                </p>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="sku">SKU</label>
              <input
                id="sku"
                name="sku"
                type="text"
                value={form.sku}
                onChange={handleChange}
                placeholder="Ví dụ: VH-00001"
              />
              {errors.sku && (
                <p className="field-error" data-testid="field-error-sku">
                  {errors.sku}
                </p>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="category">Danh mục</label>
              <select
                id="category"
                name="category"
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
                <p className="field-error" data-testid="field-error-category">
                  {errors.category}
                </p>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="price">Giá</label>
              <input
                id="price"
                name="price"
                type="number"
                value={form.price}
                onChange={handleChange}
                placeholder="Nhập giá bán"
              />
              {errors.price && (
                <p className="field-error" data-testid="field-error-price">
                  {errors.price}
                </p>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="stock">Tồn kho</label>
              <input
                id="stock"
                name="stock"
                type="number"
                value={form.stock}
                onChange={handleChange}
                placeholder="Nhập số lượng tồn"
              />
              {errors.stock && (
                <p className="field-error" data-testid="field-error-stock">
                  {errors.stock}
                </p>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="status">Trạng thái</label>
              <select
                id="status"
                name="status"
                value={form.status}
                onChange={handleChange}
              >
                <option value="active">Đang phát hành</option>
                <option value="inactive">Ngừng phát hành</option>
              </select>
            </div>

            <div className="form-actions">
              <button
                type="button"
                className="action-button"
                disabled={submitting}
                onClick={() => navigate("/products")}
              >
                Huỷ
              </button>
              <button
                type="submit"
                className="add-button"
                data-testid="submit-button"
                disabled={submitting}
              >
                {submitting ? "Đang lưu..." : "Lưu"}
              </button>
            </div>
          </form>
        )}
      </main>
    </div>
  );
}
