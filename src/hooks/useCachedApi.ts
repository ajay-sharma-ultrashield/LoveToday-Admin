import { useCallback, useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../store/apiCache";
import { setApiCacheEntry } from "../store/apiCache";

export function useCachedApi<T>(key: string, loader: () => Promise<T>) {
  const dispatch = useDispatch<AppDispatch>();
  const cachedData = useSelector((state: RootState) =>
    state.apiCache.entries[key]?.data as T | undefined,
  );
  const loaderRef = useRef(loader);
  loaderRef.current = loader;
  const [refreshToken, setRefreshToken] = useState(0);
  const [isFetching, setIsFetching] = useState(false);
  const [requestError, setRequestError] = useState<{ key: string; error: Error } | null>(null);

  useEffect(() => {
    let mounted = true;
    setIsFetching(true);
    setRequestError(null);
    loaderRef.current()
      .then((data) => {
        dispatch(setApiCacheEntry({ key, data }));
        if (mounted) setRequestError(null);
      })
      .catch((reason: unknown) => {
        if (mounted) {
          setRequestError({
            key,
            error: reason instanceof Error ? reason : new Error("Data could not be loaded"),
          });
        }
      })
      .finally(() => {
        if (mounted) setIsFetching(false);
      });
    return () => {
      mounted = false;
    };
  }, [dispatch, key, refreshToken]);

  const refresh = useCallback(() => setRefreshToken((current) => current + 1), []);

  return {
    data: cachedData,
    isLoading: cachedData === undefined && isFetching,
    isFetching,
    error: cachedData === undefined && requestError?.key === key ? requestError.error : null,
    refresh,
  };
}
