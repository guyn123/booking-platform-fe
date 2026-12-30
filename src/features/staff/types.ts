import { EAccountRole, UserStatus } from '@/types/common';

export type StaffInvitationStatus = 'PENDING' | 'ACCEPTED' | 'EXPIRED';

export interface StaffMemberResponse {
  id: string;
  email: string;
  fullName: string;
  phone: string | null;
  role: EAccountRole;
  status: UserStatus;
  lastLoginAt: string | null;
  createdAt: string;
}

export interface StaffInvitationResponse {
  id: string;
  email: string;
  status: StaffInvitationStatus;
  invitedBy: string | null;
  invitedByName: string | null;
  expiresAt: string;
  acceptedAt: string | null;
  createdAt: string;
}

export interface CreatedStaffInvitationResponse {
  invitation: StaffInvitationResponse;
  inviteToken: string;
  invitePath: string;
}

export interface StaffOverviewResponse {
  members: StaffMemberResponse[];
  invitations: StaffInvitationResponse[];
}

export interface PublicStaffInvitationResponse {
  tenantName: string;
  email: string;
  invitedByName: string | null;
  status: StaffInvitationStatus;
  expiresAt: string;
  existingAccount: boolean;
  existingAccountEligible: boolean;
  ineligibleReason: string | null;
}

export interface CreateStaffInvitationPayload {
  email: string;
  expiresInHours?: number;
}

export interface AcceptStaffInvitationPayload {
  fullName?: string;
  phone?: string;
  password: string;
}
