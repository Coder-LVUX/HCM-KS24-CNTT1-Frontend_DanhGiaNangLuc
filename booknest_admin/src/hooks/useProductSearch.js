import { useEffect, useState } from 'react';
import api from '../api/axiosClient.js';

// Hook goi API va huy request cu bang AbortController
export default function useProductSearch(params, reloadKey = 0) {
  const [data, setData] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      setLoading(true);
      setError('');
      try {
        const res = await api.get('/products', {
          params,
          signal: controller.signal,
        });
        setData(res.data.data || []);
        setTotal(res.data.total || 0);
      } catch (err) {
        // Bo qua loi khi request bi huy
        if (err.code === 'ERR_CANCELED' || err.name === 'CanceledError') {
          return;
        }
        const msg = err.response?.data?.message || err.message || 'Không thể tải danh sách sản phẩm';
        setError(msg);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    load();

    // Huy request cu khi tham so doi
    return () => {
      controller.abort();
    };
  }, [params.q, params.category, params.status, params.page, params.limit, reloadKey]);

  return { data, total, loading, error };
}

