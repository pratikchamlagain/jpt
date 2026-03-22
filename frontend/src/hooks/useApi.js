import { useState, useCallback } from "react";

/**
 * Generic hook for API calls.
 * Returns { data, loading, error, execute }
 */
export function useApi(apiFn, immediate = false, defaultData = null) {
  const [data,    setData]    = useState(defaultData);
  const [loading, setLoading] = useState(immediate);
  const [error,   setError]   = useState(null);

  const execute = useCallback(async (...args) => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiFn(...args);
      setData(res.data.data);
      return res.data.data;
    } catch (err) {
      const msg = err.response?.data?.message || err.message || "Something went wrong";
      setError(msg);
      throw new Error(msg);
    } finally {
      setLoading(false);
    }
  }, [apiFn]);

  return { data, loading, error, execute, setData };
}
