import { z } from 'zod';
import { categoryNodeSchema } from '@/api/schemas';
import type { CategoryNode } from '@/api/types';
import { apiSlice } from './apiSlice';

const categoryTreeSchema = z.array(categoryNodeSchema);

export const categoriesApi = apiSlice.injectEndpoints({
  endpoints: (build) => ({
    getCategories: build.query<CategoryNode[], void>({
      query: () => ({ url: '/api/categories' }),
      transformResponse: (raw: unknown) => categoryTreeSchema.parse(raw),
      providesTags: [{ type: 'Categories' as const, id: 'LIST' }],
    }),
  }),
});

export const { useGetCategoriesQuery } = categoriesApi;
