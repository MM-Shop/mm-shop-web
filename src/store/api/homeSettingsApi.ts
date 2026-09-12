import { homeSettingsSchema } from '@/api/schemas';
import type { HomeSettings } from '@/api/types';
import { apiSlice } from './apiSlice';

export const homeSettingsApi = apiSlice.injectEndpoints({
  endpoints: (build) => ({
    getHomeSettings: build.query<HomeSettings, void>({
      query: () => ({ url: '/api/home-settings' }),
      transformResponse: (raw: unknown) => homeSettingsSchema.parse(raw),
      providesTags: [{ type: 'HomeSettings' as const, id: 'SINGLETON' }],
    }),
  }),
});

export const { useGetHomeSettingsQuery } = homeSettingsApi;
