import axios from 'axios';

const LOCALE_KEY = 'mm_locale';

const client = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '',
});

client.interceptors.request.use((config) => {
  const locale = localStorage.getItem(LOCALE_KEY) ?? 'en';
  config.headers['Accept-Language'] = locale;
  return config;
});

export default client;
