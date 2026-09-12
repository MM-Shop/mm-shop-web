import { z } from 'zod';
import { contactSchema } from '@/api/schemas';
import type { Contact } from '@/api/types';
import { apiSlice } from './apiSlice';

const contactListSchema = z.array(contactSchema);

export const contactsApi = apiSlice.injectEndpoints({
  endpoints: (build) => ({
    getContacts: build.query<Contact[], void>({
      query: () => ({ url: '/api/contacts' }),
      transformResponse: (raw: unknown) => contactListSchema.parse(raw),
      providesTags: [{ type: 'Contacts' as const, id: 'LIST' }],
    }),
  }),
});

export const { useGetContactsQuery } = contactsApi;
