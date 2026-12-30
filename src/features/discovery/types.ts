export type ResourceCategory = 'THE_THAO' | 'HOC_TAP';

export type DiscoverySortOption =
  | 'featured'
  | 'availability'
  | 'price_asc'
  | 'price_desc'
  | 'name';

export type TimeWindowPresetId = 'all' | 'morning' | 'afternoon' | 'evening' | 'custom';

export interface PublicDynamicFilterField {
  key: string;
  label: string;
  type: 'select' | 'boolean' | 'number_min' | string;
  source: 'attributes' | 'column' | string;
  options: string[];
}

export interface PublicSearchCityFilterOption {
  city: string;
  venueCount: number;
  districts: string[];
}

export interface PublicSearchCategoryOption {
  code: ResourceCategory;
  label: string;
}

export interface PublicSearchResourceTypeOption {
  id: string;
  code: string;
  name: string;
  category: ResourceCategory;
  icon: string | null;
  slotMinutes: number;
  venueCount: number;
  filters: PublicDynamicFilterField[];
}

export interface PublicSearchFiltersResponse {
  cities: PublicSearchCityFilterOption[];
  categories: PublicSearchCategoryOption[];
  resourceTypes: PublicSearchResourceTypeOption[];
}

export interface PublicVenueCardResponse {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  address: string;
  ward: string | null;
  district: string | null;
  city: string;
  phone: string | null;
  timezone: string;
  coverImageUrl: string | null;
  coverImageAlt: string | null;
  imageCount: number;
  categories: ResourceCategory[];
  resourceTypeCodes: string[];
  resourceTypeNames: string[];
  activeResourceCount: number;
  matchedResourceCount: number;
  minPricePerHour: number | null;
  maxPricePerHour: number | null;
  openOnDate: boolean;
  openTime: string | null;
  closeTime: string | null;
  availableSlotCount: number;
  quickSlots: string[];
  highlightTags: string[];
}

export interface PublicVenueSearchResponse {
  date: string;
  items: PublicVenueCardResponse[];
  page: number;
  size: number;
  totalItems: number;
  totalPages: number;
}

export interface DiscoverySearchParams {
  q: string;
  city: string;
  district: string;
  category: ResourceCategory | '';
  resourceTypeCode: string;
  date: string;
  startTime: string;
  endTime: string;
  onlyAvailable: boolean;
  sort: DiscoverySortOption;
  page: number;
  size: number;
  dynamicFilters: Record<string, string>;
}
