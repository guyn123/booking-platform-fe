export type SlotVariant = "booked" | "available" | "group";

export interface ScheduleSlot {
  id: string;
  title: string;
  subtitle: string;
  timeRange: string;
  variant: SlotVariant;
  startCol: number;
  spanCols: number;
}

export interface ScheduleRow {
  id: string;
  resourceName: string;
  slots: ScheduleSlot[];
}

export const SCHEDULE_HOURS = ["16:00", "17:00", "18:00", "19:00", "20:00"];

export const SCHEDULE_ROWS: ScheduleRow[] = [
  {
    id: "san-01",
    resourceName: "Sân 01",
    slots: [
      {
        id: "san-01-16",
        title: "Minh Anh",
        subtitle: "đã giữ",
        timeRange: "16:00 – 18:00",
        variant: "booked",
        startCol: 0,
        spanCols: 2,
      },
      {
        id: "san-01-19",
        title: "Còn trống",
        subtitle: "đặt được",
        timeRange: "19:00 – 21:00",
        variant: "available",
        startCol: 3,
        spanCols: 2,
      },
    ],
  },
  {
    id: "san-02",
    resourceName: "Sân 02",
    slots: [
      {
        id: "san-02-16",
        title: "Còn trống",
        subtitle: "đặt được",
        timeRange: "16:00 – 18:00",
        variant: "available",
        startCol: 0,
        spanCols: 2,
      },
      {
        id: "san-02-18",
        title: "CLB Smash",
        subtitle: "đã giữ",
        timeRange: "18:00 – 20:00",
        variant: "booked",
        startCol: 2,
        spanCols: 2,
      },
    ],
  },
  {
    id: "phong-a",
    resourceName: "Phòng A",
    slots: [
      {
        id: "phong-a-17",
        title: "Nhóm đồ án",
        subtitle: "đã giữ",
        timeRange: "17:00 – 19:00",
        variant: "group",
        startCol: 1,
        spanCols: 2,
      },
      {
        id: "phong-a-19",
        title: "Còn trống",
        subtitle: "đặt được",
        timeRange: "19:00 – 21:00",
        variant: "available",
        startCol: 3,
        spanCols: 2,
      },
    ],
  },
];
