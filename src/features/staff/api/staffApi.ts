import { fetcher } from '@/api/Fetcher';
import { AuthSessionResponse, UserStatus } from '@/types/common';
import {
  AcceptStaffInvitationPayload,
  CreatedStaffInvitationResponse,
  CreateStaffInvitationPayload,
  PublicStaffInvitationResponse,
  StaffMemberResponse,
  StaffOverviewResponse,
} from '../types';

export const ownerStaffApi = {
  getOverview: () =>
    fetcher<StaffOverviewResponse>({
      url: '/owner/staff',
      method: 'GET',
    }),

  createInvitation: (payload: CreateStaffInvitationPayload) =>
    fetcher<CreatedStaffInvitationResponse>({
      url: '/owner/staff/invitations',
      method: 'POST',
      data: payload,
    }),

  resendInvitation: (invitationId: string) =>
    fetcher<CreatedStaffInvitationResponse>({
      url: `/owner/staff/invitations/${invitationId}/resend`,
      method: 'POST',
    }),

  revokeInvitation: (invitationId: string) =>
    fetcher<null>({
      url: `/owner/staff/invitations/${invitationId}`,
      method: 'DELETE',
    }),

  updateStaffStatus: (staffUserId: string, status: UserStatus) =>
    fetcher<StaffMemberResponse>({
      url: `/owner/staff/${staffUserId}/status`,
      method: 'PATCH',
      data: { status },
    }),

  removeStaffMember: (staffUserId: string) =>
    fetcher<null>({
      url: `/owner/staff/${staffUserId}`,
      method: 'DELETE',
    }),
};

const PUBLIC_OPTIONS = {
  withAuth: false,
  skipAuthRefresh: true,
};

export const publicStaffInvitationApi = {
  inspectInvitation: (token: string) =>
    fetcher<PublicStaffInvitationResponse>(
      {
        url: `/public/staff-invitations/${encodeURIComponent(token)}`,
        method: 'GET',
      },
      PUBLIC_OPTIONS,
    ),

  acceptInvitation: (token: string, payload: AcceptStaffInvitationPayload) =>
    fetcher<AuthSessionResponse>(
      {
        url: `/public/staff-invitations/${encodeURIComponent(token)}/accept`,
        method: 'POST',
        data: payload,
      },
      PUBLIC_OPTIONS,
    ),
};
