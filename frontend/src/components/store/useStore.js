import { create } from 'zustand';

export const useStore = create((set) => ({
  response: null,
  loading: false,
  error: null,
  setResponse: (data) => set({ response: data, loading: false, error: null }),
  setError: (err) => set({ error: err, loading: false }),
  startLoading: () => set({ loading: true }),
}));