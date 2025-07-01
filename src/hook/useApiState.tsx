import { useState, useCallback } from 'react';

export interface ApiState<T = any> {
  data: T | null;
  loading: boolean;
  error: string | null;
}

export interface UseApiStateOptions {
  initialData?: any;
  onSuccess?: (data: any) => void;
  onError?: (error: string) => void;
}

export const useApiState = <T = any>(options: UseApiStateOptions = {}) => {
  const { initialData = null, onSuccess, onError } = options;
  
  const [state, setState] = useState<ApiState<T>>({
    data: initialData,
    loading: false,
    error: null,
  });

  const setLoading = useCallback((loading: boolean) => {
    setState(prev => ({ ...prev, loading }));
  }, []);

  const setData = useCallback((data: T) => {
    setState({ data, loading: false, error: null });
    onSuccess?.(data);
  }, [onSuccess]);

  const setError = useCallback((error: string) => {
    setState(prev => ({ ...prev, error, loading: false }));
    onError?.(error);
  }, [onError]);

  const reset = useCallback(() => {
    setState({ data: initialData, loading: false, error: null });
  }, [initialData]);

  const execute = useCallback(async <R = T>(
    apiCall: () => Promise<R>,
    transformData?: (data: R) => T
  ): Promise<R | null> => {
    try {
      setLoading(true);
      const result = await apiCall();
      const finalData = transformData ? transformData(result) : (result as unknown as T);
      setData(finalData);
      return result;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An error occurred';
      setError(errorMessage);
      return null;
    }
  }, [setLoading, setData, setError]);

  return {
    ...state,
    setLoading,
    setData,
    setError,
    reset,
    execute,
  };
};

export default useApiState; 
