import { useEffect } from 'react';
import { Provider, useDispatch } from 'react-redux';
import { RouterProvider } from 'react-router-dom';
import { store, type AppDispatch } from '@/store';
import { API_TAG_TYPES, apiSlice } from '@/store/api/apiSlice';
import { router } from '@/router';
import { ToastProvider } from '@/components/ui/Toast';

function LocaleChangeWatcher() {
  const dispatch = useDispatch<AppDispatch>();
  useEffect(() => {
    function onLocaleChange() {
      // Bare tag types (no id) invalidate every cached entry of that type,
      // so product detail pages refetch too - not just the list endpoints.
      dispatch(apiSlice.util.invalidateTags([...API_TAG_TYPES]));
    }
    window.addEventListener('mm:locale-change', onLocaleChange);
    return () => window.removeEventListener('mm:locale-change', onLocaleChange);
  }, [dispatch]);
  return null;
}

export default function App() {
  return (
    <Provider store={store}>
      <LocaleChangeWatcher />
      <ToastProvider>
        <RouterProvider router={router} />
      </ToastProvider>
    </Provider>
  );
}
