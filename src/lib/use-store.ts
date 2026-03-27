import { useState, useEffect } from "react";

/**
 * Hydration-safe hook for Zustand stores.
 * Returns undefined during SSR, then the actual store value after hydration.
 */
export function useStore<T, F>(
  store: (callback: (state: T) => F) => F,
  callback: (state: T) => F
): F | undefined {
  const result = store(callback);
  const [data, setData] = useState<F>();

  useEffect(() => {
    setData(result);
  }, [result]);

  return data;
}
