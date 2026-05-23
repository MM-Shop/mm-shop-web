import { productGroupDetailResponseSchema, productListResponseSchema } from '@/api/schemas';
import { normalizeListResponse, normalizeProductDetail } from '@/api/normalize';
import type { NormalizedListResponse, NormalizedProductDetail } from '@/api/types';
import { apiSlice } from './apiSlice';

export type SortKey = 'name' | 'newest';

export interface GetProductsArgs {
  category?: string;
  page?: number;
  perPage?: number;
}

export const catalogApi = apiSlice.injectEndpoints({
  endpoints: (build) => ({
    getProducts: build.query<NormalizedListResponse, GetProductsArgs>({
      query: ({ category, page = 1, perPage = 200 }) => ({
        url: '/api/products',
        params: {
          ...(category ? { category } : {}),
          page,
          per_page: perPage,
        },
      }),
      transformResponse: (raw: unknown) =>
        normalizeListResponse(productListResponseSchema.parse(raw)),
      providesTags: (result) =>
        result
          ? [
              ...result.data.map((g) => ({ type: 'Products' as const, id: g.groupId })),
              { type: 'Products' as const, id: 'LIST' },
            ]
          : [{ type: 'Products' as const, id: 'LIST' }],
    }),
    getProductBySlug: build.query<NormalizedProductDetail, string>({
      query: (slug) => ({ url: `/api/products/${slug}` }),
      transformResponse: (raw: unknown) =>
        normalizeProductDetail(productGroupDetailResponseSchema.parse(raw)),
      providesTags: (_r, _e, slug) => [{ type: 'Product' as const, id: slug }],
    }),
    getHomeProducts: build.query<NormalizedListResponse, void>({
      query: () => ({ url: '/api/home-products' }),
      transformResponse: (raw: unknown) =>
        normalizeListResponse(productListResponseSchema.parse(raw)),
      providesTags: (result) =>
        result
          ? [
              ...result.data.map((g) => ({ type: 'Products' as const, id: g.groupId })),
              { type: 'Products' as const, id: 'HOME' },
            ]
          : [{ type: 'Products' as const, id: 'HOME' }],
    }),
  }),
});

export const { useGetProductsQuery, useGetProductBySlugQuery, useGetHomeProductsQuery } =
  catalogApi;
