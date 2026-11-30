import { useCallback, useEffect, useState } from "react";
import api from "../api/axiosClient.js";

export default function useProductSearch(params) {
  const [data, setData] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [reloadCount, setReloadCount] = useState(0);

  const reload = useCallback(() => {
    setReloadCount((c) => c + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const cleanParams = {
          page: params.page || 1,
          limit: params.limit || 8,
        };
        if (params.q) cleanParams.q = params.q;
        if (params.category) cleanParams.category = params.category;
        if (params.status) cleanParams.status = params.status;

        const res = await api.get("/products", {
          params: cleanParams,
          signal: controller.signal,
        });
        setData(res.data?.data || []);
        setTotal(res.data?.total ?? 0);
      } catch (err) {
        if (err.code === "ERR_CANCELED" || err.name === "CanceledError") return;
        setError(err.response?.data?.message || err.message || "Có lỗi xảy ra");
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    load();

    return () => {
      controller.abort();
    };
  }, [params.q, params.category, params.status, params.page, params.limit, reloadCount]);

  return { data, setData, total, setTotal, loading, error, reload };
}
