import { useEffect } from 'react';
import { Provider, useDispatch } from 'react-redux';
import { RouterProvider } from 'react-router-dom';
import { store, type AppDispatch } from '@/store';
import { apiSlice } from '@/store/api/apiSlice';
import { router } from '@/router';
import { ToastProvider } from '@/components/ui/Toast';

function LocaleChangeWatcher() {
  const dispatch = useDispatch<AppDispatch>();
  useEffect(() => {
    function onLocaleChange() {
      dispatch(
        apiSlice.util.invalidateTags([
          { type: 'Categories', id: 'LIST' },
          { type: 'Products', id: 'LIST' },
          { type: 'Products', id: 'HOME' },
        ]),
      );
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
