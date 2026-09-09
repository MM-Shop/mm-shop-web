import { createApi } from '@reduxjs/toolkit/query/react';
import { axiosBaseQuery } from './axiosBaseQuery';

// Every server response is locale-dependent (the API translates by
// Accept-Language), so all of these are invalidated on a language change.
// Keep new tag types in this list, not inline below.
export const API_TAG_TYPES = ['Products', 'Product', 'Categories'] as const;

export const apiSlice = createApi({
  reducerPath: 'api',
  baseQuery: axiosBaseQuery(),
  tagTypes: API_TAG_TYPES,
  endpoints: () => ({}),
});
