export type VenueCategoryId =
  | "all"
  | "badminton"
  | "pickleball"
  | "football"
  | "tennis"
  | "study";

export interface CategoryOption {
  id: VenueCategoryId;
  label: string;
}

export interface VenueTimeSlot {
  start: string;
  end: string;
  available: boolean;
  price?: number;
}

export interface FeaturedVenue {
  id: string;
  name: string;
  category: Exclude<VenueCategoryId, "all">;
  categoryLabel: string;
  district: string;
  address: string;
  rating: number;
  reviewCount: number;
  pricePerHour: number;
  priceFormatted: string;
  image: string;
  imageAlt: string;
  badge?: {
    label: string;
    tone: "instant" | "hot";
  };
  courtLabel: string;
  amenities: string[];
  quickSlots: string[];
  slots: VenueTimeSlot[];
}

export const VENUE_CATEGORIES: CategoryOption[] = [
  { id: "all", label: "Tất cả" },
  { id: "badminton", label: "Cầu lông" },
  { id: "pickleball", label: "Pickleball" },
  { id: "football", label: "Bóng đá mini" },
  { id: "tennis", label: "Tennis" },
  { id: "study", label: "Phòng học nhóm" },
];

export const DISTRICT_OPTIONS = [
  "Tất cả khu vực",
  "Thanh Xuân, Hà Nội",
  "Cầu Giấy, Hà Nội",
  "Quận 2, TP.HCM",
  "Bình Thạnh, TP.HCM",
  "Đống Đa, Hà Nội",
  "Quận 7, TP.HCM",
];

export const TIME_RANGE_OPTIONS = [
  "Mọi khung giờ",
  "Sáng (06:00 – 11:30)",
  "Chiều (13:00 – 17:30)",
  "Tối (17:30 – 22:00)",
];

export const FEATURED_VENUES: FeaturedVenue[] = [
  {
    id: "fitzone-badminton",
    name: "Sân cầu lông FitZone Nguyễn Trãi",
    category: "badminton",
    categoryLabel: "Cầu lông",
    district: "Thanh Xuân, Hà Nội",
    address: "124 Nguyễn Trãi, Thanh Xuân",
    rating: 4.9,
    reviewCount: 186,
    pricePerHour: 120000,
    priceFormatted: "120.000đ",
    image: "/img/landing/venue-badminton.svg",
    imageAlt: "Sân cầu lông trong nhà tiêu chuẩn ánh sáng LED FitZone",
    badge: { label: "Xác nhận tức thì", tone: "instant" },
    courtLabel: "Sân 02 · Thảm tiêu chuẩn",
    amenities: ["Thảm PVC thi đấu", "Đèn chống chói", "Gửi xe miễn phí"],
    quickSlots: ["16:30", "18:00", "19:30"],
    slots: [
      { start: "08:00", end: "09:00", available: false },
      { start: "09:30", end: "10:30", available: true },
      { start: "11:00", end: "12:00", available: true },
      { start: "13:30", end: "14:30", available: false },
      { start: "15:00", end: "16:00", available: true },
      { start: "16:30", end: "17:30", available: true },
      { start: "18:00", end: "19:00", available: true },
      { start: "19:30", end: "20:30", available: true },
    ],
  },
  {
    id: "skyline-pickleball",
    name: "Skyline Rooftop Pickleball Club",
    category: "pickleball",
    categoryLabel: "Pickleball",
    district: "Quận 2, TP.HCM",
    address: "88 Thảo Điền, TP. Thủ Đức",
    rating: 4.9,
    reviewCount: 142,
    pricePerHour: 180000,
    priceFormatted: "180.000đ",
    image: "/img/landing/venue-pickleball.svg",
    imageAlt: "Cụm sân Pickleball ngoài trời trên tầng thượng Skyline",
    badge: { label: "Hot cuối tuần", tone: "hot" },
    courtLabel: "Court A3 · Ngoài trời view thoáng",
    amenities: ["Mặt sân USAPA", "Cho thuê vợt", "Quầy nước lạnh"],
    quickSlots: ["17:00", "18:30", "20:00"],
    slots: [
      { start: "07:00", end: "08:00", available: true },
      { start: "08:30", end: "09:30", available: false },
      { start: "15:30", end: "16:30", available: true },
      { start: "17:00", end: "18:00", available: true },
      { start: "18:30", end: "19:30", available: true },
      { start: "20:00", end: "21:00", available: true },
      { start: "21:00", end: "22:00", available: false },
      { start: "10:00", end: "11:00", available: true },
    ],
  },
  {
    id: "arena5-football",
    name: "Sân bóng mini Arena 5 Cầu Giấy",
    category: "football",
    categoryLabel: "Bóng đá mini",
    district: "Cầu Giấy, Hà Nội",
    address: "Ngõ 68 Trần Thái Tông, Cầu Giấy",
    rating: 4.8,
    reviewCount: 231,
    pricePerHour: 350000,
    priceFormatted: "350.000đ",
    image: "/img/landing/venue-football.svg",
    imageAlt: "Sân bóng đá mini cỏ nhân tạo 5 người Arena 5",
    badge: { label: "Xác nhận tức thì", tone: "instant" },
    courtLabel: "Sân 5 người · Cỏ FIFA mới",
    amenities: ["Cỏ nhân tạo 50mm", "Đèn cao áp LED", "Phòng tắm nước nóng"],
    quickSlots: ["17:30", "19:00", "20:30"],
    slots: [
      { start: "07:30", end: "09:00", available: true },
      { start: "09:00", end: "10:30", available: true },
      { start: "14:30", end: "16:00", available: false },
      { start: "16:00", end: "17:30", available: true },
      { start: "17:30", end: "19:00", available: true },
      { start: "19:00", end: "20:30", available: true },
      { start: "20:30", end: "22:00", available: true },
      { start: "11:00", end: "12:30", available: false },
    ],
  },
  {
    id: "nordic-study-hub",
    name: "Nordic Study & Meeting Hub",
    category: "study",
    categoryLabel: "Phòng học nhóm",
    district: "Đống Đa, Hà Nội",
    address: "42 Thái Hà, Đống Đa",
    rating: 4.9,
    reviewCount: 119,
    pricePerHour: 95000,
    priceFormatted: "95.000đ",
    image: "/img/landing/venue-study-room.svg",
    imageAlt: "Phòng học nhóm ánh sáng tự nhiên có bảng kính và bàn gỗ sồi",
    badge: { label: "Giờ đẹp hôm nay", tone: "hot" },
    courtLabel: "Phòng Oak 04 · Tối đa 8 người",
    amenities: ["Wifi 500Mbps", "Bảng kính + TV 4K", "Trà & nước lọc"],
    quickSlots: ["09:00", "14:00", "19:00"],
    slots: [
      { start: "08:00", end: "09:00", available: false },
      { start: "09:00", end: "10:00", available: true },
      { start: "10:30", end: "11:30", available: true },
      { start: "14:00", end: "15:00", available: true },
      { start: "15:30", end: "16:30", available: true },
      { start: "17:00", end: "18:00", available: false },
      { start: "19:00", end: "20:00", available: true },
      { start: "20:30", end: "21:30", available: true },
    ],
  },
  {
    id: "bluecourt-tennis",
    name: "BlueCourt Tennis & Athletic Club",
    category: "tennis",
    categoryLabel: "Tennis",
    district: "Quận 7, TP.HCM",
    address: "15 Nguyễn Lương Bằng, Phú Mỹ Hưng",
    rating: 4.8,
    reviewCount: 94,
    pricePerHour: 240000,
    priceFormatted: "240.000đ",
    image: "/img/landing/venue-tennis.svg",
    imageAlt: "Sân Tennis mặt cứng xanh dương tiêu chuẩn thi đấu BlueCourt",
    badge: { label: "Xác nhận tức thì", tone: "instant" },
    courtLabel: "Sân số 01 · Mặt cứng xanh",
    amenities: ["Mặt sân Plexipave", "Mái che khán đài", "Bãi đậu ô tô"],
    quickSlots: ["06:30", "16:30", "18:30"],
    slots: [
      { start: "06:30", end: "07:30", available: true },
      { start: "08:00", end: "09:00", available: false },
      { start: "15:00", end: "16:00", available: true },
      { start: "16:30", end: "17:30", available: true },
      { start: "18:30", end: "19:30", available: true },
      { start: "20:00", end: "21:00", available: true },
      { start: "21:00", end: "22:00", available: false },
      { start: "09:30", end: "10:30", available: true },
    ],
  },
  {
    id: "the-pod-meeting",
    name: "The Pod Studio & Phòng họp nhóm",
    category: "study",
    categoryLabel: "Phòng học nhóm",
    district: "Bình Thạnh, TP.HCM",
    address: "210 Điện Biên Phủ, Bình Thạnh",
    rating: 4.8,
    reviewCount: 158,
    pricePerHour: 110000,
    priceFormatted: "110.000đ",
    image: "/img/landing/venue-coworking.svg",
    imageAlt: "Phòng họp nhóm hiện đại có màn hình trình chiếu The Pod",
    badge: { label: "Xác nhận tức thì", tone: "instant" },
    courtLabel: "Phòng Sky 02 · Tối đa 10 người",
    amenities: ["Cách âm tiêu chuẩn", "Màn hình trình chiếu", "Điều hòa riêng"],
    quickSlots: ["10:00", "15:00", "18:30"],
    slots: [
      { start: "08:30", end: "09:30", available: true },
      { start: "10:00", end: "11:00", available: true },
      { start: "13:30", end: "14:30", available: false },
      { start: "15:00", end: "16:00", available: true },
      { start: "16:30", end: "17:30", available: true },
      { start: "18:30", end: "19:30", available: true },
      { start: "20:00", end: "21:00", available: true },
      { start: "11:30", end: "12:30", available: false },
    ],
  },
];

export function matchesTimeRange(slotStart: string, range: string): boolean {
  if (range === "Mọi khung giờ") return true;
  const hour = Number(slotStart.split(":")[0]);
  if (range.startsWith("Sáng")) return hour >= 6 && hour < 12;
  if (range.startsWith("Chiều")) return hour >= 12 && hour < 17.5;
  if (range.startsWith("Tối")) return hour >= 17;
  return true;
}
