import { PaymentMethod } from '@/features/payment/types';
import { TenantResourceUsageResponse } from '@/features/resource/types';

export interface PlanCatalogItem {
  code: string;
  name: string;
  maxResources: number | null;
  hasReports: boolean;
  priceVndPerMonth: number;
}

export interface OwnerPlanOverviewResponse {
  currentPlan: PlanCatalogItem;
  usage: TenantResourceUsageResponse;
  availablePlans: PlanCatalogItem[];
}

export interface RevenueByMethodItem {
  method: PaymentMethod;
  label: string;
  netAmount: number;
  transactionCount: number;
}

export interface DailyReportPoint {
  date: string;
  bookingCount: number;
  onlineCount: number;
  staffCount: number;
  cancelledCount: number;
  noShowCount: number;
  grossBookingValue: number;
  netRevenueCollected: number;
  bookedMinutes: number;
  availableMinutes: number;
  occupancyRatePercent: number;
}

export interface ResourceReportRow {
  resourceId: string;
  resourceName: string;
  resourceTypeName: string | null;
  venueId: string;
  venueName: string;
  active: boolean;
  bookingCount: number;
  completedCount: number;
  cancelledCount: number;
  noShowCount: number;
  grossBookingValue: number;
  netRevenueCollected: number;
  bookedMinutes: number;
  availableMinutes: number;
  occupancyRatePercent: number;
}

export interface HourlyDemandPoint {
  hour: number;
  label: string;
  bookingCount: number;
  grossBookingValue: number;
}

export interface ReportKpiSummary {
  totalBookings: number;
  confirmedCount: number;
  completedCount: number;
  cancelledCount: number;
  noShowCount: number;
  onlineBookings: number;
  staffBookings: number;
  cancellationRatePercent: number;
  noShowRatePercent: number;
  grossBookingValue: number;
  netRevenueCollected: number;
  outstandingBalance: number;
  refundedAmount: number;
  totalBookedMinutes: number;
  totalAvailableMinutes: number;
  occupancyRatePercent: number;
}

export interface OwnerReportOverviewResponse {
  fromDate: string;
  toDate: string;
  venueId: string | null;
  scopeLabel: string;
  usage: TenantResourceUsageResponse;
  summary: ReportKpiSummary;
  revenueByMethod: RevenueByMethodItem[];
  dailySeries: DailyReportPoint[];
  resourceBreakdown: ResourceReportRow[];
  peakHours: HourlyDemandPoint[];
}
