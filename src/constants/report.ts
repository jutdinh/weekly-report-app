export const DEFAULT_TASK_CODE = "N/A";
export const DEFAULT_REPORT_SUBJECT = "Weekly Report";
export const DEFAULT_PROCESS_STATUS = "Không có";

export const REPORT_STATUSES = ["draft", "exported"] as const;
export type ReportStatus = (typeof REPORT_STATUSES)[number];

export const DEFAULT_PROCESS_ITEMS = [
  { label: "Phiếu yêu cầu tính năng", status: DEFAULT_PROCESS_STATUS },
  { label: "Viết test case", status: DEFAULT_PROCESS_STATUS },
  {
    label: "Kiểm tra R&D: Phiếu yêu cầu kiểm tra nội bộ",
    status: DEFAULT_PROCESS_STATUS,
  },
  { label: "Gửi yêu cầu kiểm tra", status: DEFAULT_PROCESS_STATUS },
  { label: "Theo dõi và fix bugs", status: DEFAULT_PROCESS_STATUS },
  { label: "Bàn giao sản phẩm", status: DEFAULT_PROCESS_STATUS },
  { label: "Tài liệu ISO", status: DEFAULT_PROCESS_STATUS },
] as const;

export function createDefaultProcessManagement() {
  return DEFAULT_PROCESS_ITEMS.map((item) => ({ ...item }));
}
