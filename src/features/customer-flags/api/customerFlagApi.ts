import { fetcher } from '@/api/Fetcher';
import {
  CreateCustomerFlagPayload,
  CustomerFlagAction,
  CustomerFlagResponse,
  UpdateCustomerFlagPayload,
} from '../types';

export const customerFlagApi = {
  listFlags: (params?: { action?: CustomerFlagAction; q?: string }) =>
    fetcher<CustomerFlagResponse[]>({
      url: '/manage/customer-flags',
      method: 'GET',
      params: {
        ...(params?.action ? { action: params.action } : {}),
        ...(params?.q?.trim() ? { q: params.q.trim() } : {}),
      },
    }),

  createFlag: (payload: CreateCustomerFlagPayload) =>
    fetcher<CustomerFlagResponse>({
      url: '/manage/customer-flags',
      method: 'POST',
      data: payload,
    }),

  updateFlag: (flagId: string, payload: UpdateCustomerFlagPayload) =>
    fetcher<CustomerFlagResponse>({
      url: `/manage/customer-flags/${encodeURIComponent(flagId)}`,
      method: 'PUT',
      data: payload,
    }),

  deleteFlag: (flagId: string) =>
    fetcher<null>({
      url: `/manage/customer-flags/${encodeURIComponent(flagId)}`,
      method: 'DELETE',
    }),
};
