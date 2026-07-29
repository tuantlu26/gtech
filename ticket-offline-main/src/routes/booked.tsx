import { createFileRoute } from "@tanstack/react-router";
import {
  useReactTable,
  getCoreRowModel,
  createColumnHelper,
  flexRender,
} from "@tanstack/react-table";
import { useTickets } from "~/shared/hooks/useTickets";
import {
  formatPrice,
  formatTime,
  formatFullDate,
  formatDate,
  cn,
} from "~/lib/utils";
import { Input } from "~/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select";
import {
  ArrivalIcon,
  CalenderIcon,
  PrintIcon,
  SearchIcon,
} from "~/components/icons";
import Pagination from "~/shared/components/Pagination";
import { useState, useRef } from "react";
import type { Ticket } from "~/api";
import { DayPicker } from "react-day-picker";
import "react-day-picker/dist/style.css";
import { format } from "date-fns";
import { Button } from "~/components/ui/button";
import { RefreshCw } from "lucide-react";
import vi from "date-fns/locale/vi";
import { useClickOutside } from "~/lib/useClickOutside";
import TicketPreview from "../components/tickets/TicketPreview";
import React from "react";
import { useOrderStatistics } from "~/shared/hooks/useOrderStatistics";
import { useRetailers } from "~/shared/hooks/useRetailers";
import StatusBadge from "~/components/ui/StatusBadge";

// Định nghĩa lại type Order cho đúng với Ticket
type Order = Ticket;

// A component to render the status badge based on the ticket status
const convertStatus = ({ status }: { status: Order["status"] }) => {
  let color = "";
  let text = "";

  switch (status) {
    case "active":
      color = "#FF7F37";
      text = "Chờ lên xe";
      break;
    case "used":
      color = "#4264DF";
      text = "Đã sử dụng";
      break;
    case "cancelled":
      color = "#8B8B8B";
      text = "Đã huỷ";
      break;
    default:
      color = "text-gray-700";
      text = "Không rõ";
  }

  return {
    text,
    color,
  };
};

const formatPaymentMethod = (saleChannel: string) => {
  switch (saleChannel) {
    case "QR_Code":
      return "Chuyển khoản";
    case "Cash":
      return "Tiền mặt";
    default:
      return saleChannel;
  }
};

const formatSaleChannel = (saleChannel: string) => {
  switch (saleChannel) {
    case "counter":
      return "Vé Offline";
    case "online":
      return "Vé Online";
  }
};

const columnHelper = createColumnHelper<Order>();

const columns = [
  columnHelper.display({
    id: "actions",
    header: () => <span className="text-center block">Thao tác</span>,
    cell: (info) => {
      const ticket = info.row.original;
      return (
        <div className="flex justify-center">
          <PrintTicketButton ticket={ticket} />
        </div>
      );
    },
  }),
  columnHelper.accessor("ticket_number", {
    header: () => "Mã vé",
    cell: (info) => (
      <span className="font-medium text-gray-800">
        {String(info.getValue() ?? "")}
      </span>
    ),
  }),
  columnHelper.accessor("status", {
    header: () => "Trạng thái vé",
    cell: (info) => (
      <StatusBadge
        text={convertStatus(info.row.original).text}
        color={convertStatus(info.row.original).color}
      />
    ),
  }),

  columnHelper.accessor("sale_channel", {
    header: () => "Kênh bán",
    cell: (info) => (
      <span className="font-medium text-gray-800">
        {formatSaleChannel(info.getValue() ?? "")}
      </span>
    ),
  }),

  columnHelper.accessor("customer_name", {
    header: () => "Tên khách hàng",
    cell: (info) => (
      <span className="font-medium text-gray-800">
        {String(info.getValue() ?? "")}
      </span>
    ),
  }),
  columnHelper.accessor("customer_phone", {
    header: () => "Số điện thoại",
    cell: (info) => (
      <span className="font-medium text-gray-800">
        {String(info.getValue() ?? "")}
      </span>
    ),
  }),
  columnHelper.accessor("created_at", {
    header: () => "Thời gian bán vé",
    cell: (info) => formatFullDate(info.getValue()),
  }),
  columnHelper.accessor("tickets", {
    header: () => "Tuyến đi",
    cell: (info) => {
      const ticket = info.row.original;
      return (
        <div className="flex items-center justify-start gap-2">
          <div className="w-4">
            <ArrivalIcon />
          </div>
          <div className="flex flex-col">
            <span className="font-bold">
              {ticket?.dropoff?.arrival_place?.name}
            </span>
            <span className="text-gray-500">
              {ticket?.dropoff?.location_name}
            </span>
          </div>
        </div>
      );
    },
  }),
  columnHelper.accessor("departure_date", {
    header: () => "Thời gian khởi hành",
    cell: (info) => {
      const ticket = info.row.original;
      return (
        <span>
          {formatTime(ticket?.departure_time)} -{" "}
          {formatDate(ticket?.departure_date)}
        </span>
      );
    },
  }),
  columnHelper.accessor("bus_schedule.bus.license_plate", {
    header: () => "Biển số xe",
    cell: (info) => {
      const ticket = info.row.original;
      return <span>{ticket?.bus_schedule?.bus?.license_plate}</span>;
    },
  }),
  columnHelper.accessor("price", {
    header: () => "Tổng tiền",
    cell: (info) => (
      <span className="font-bold">
        {formatPrice(Number(info.getValue() ?? 0))}
      </span>
    ),
  }),
  columnHelper.accessor("issued_by_employee", {
    header: () => "Người bán vé",
    cell: (info) => {
      const issuerName = info.getValue()?.fullName;
      return (
        <span className="font-medium text-gray-800">
          {issuerName || "1Platform"}
        </span>
      );
    },
  }),

  columnHelper.accessor("payment_method", {
    header: () => "Thanh toán",
    cell: (info) => {
      const ticket = info.row.original;
      return formatPaymentMethod(ticket?.order?.payment_method ?? "");
    },
  }),
];

const statusOptions = [
  { value: "all", label: "Tất cả", color: "text-gray-700" },
  { value: "active", label: "Chờ lên xe", color: "text-[#FF7F37]" },
  { value: "used", label: "Đã sử dụng", color: "text-[#4264DF]" },
  // { value: "cancelled", label: "Đã huỷ", color: "text-[#8B8B8B]" },
];

// const TIME_FILTERS = [
//   { label: "Hôm nay", value: "today" },
//   { label: "Hôm qua", value: "yesterday" },
//   { label: "Tuần này", value: "this_week" },
//   { label: "Tuần trước", value: "last_week" },
//   { label: "Tháng này", value: "this_month" },
//   { label: "Tháng trước", value: "last_month" },
//   { label: "Tuỳ chọn", value: "custom" },
// ];

// Component con xử lý in vé
const PrintTicketButton: React.FC<{ ticket: any }> = React.memo(
  ({ ticket }) => {
    const printRef = React.useRef<HTMLDivElement>(null);
    const employeeName =
      typeof window !== "undefined"
        ? localStorage.getItem("employee_name")
        : "";

    const handlePrint = () => {
      const node = printRef.current;
      if (node) {
        const iframe = document.createElement("iframe");
        iframe.style.display = "none";
        document.body.appendChild(iframe);

        const printDocument = iframe.contentWindow?.document;
        if (printDocument) {
          document.head
            .querySelectorAll("link, style")
            .forEach((htmlElement) => {
              printDocument.head.appendChild(htmlElement.cloneNode(true));
            });

          printDocument.body.innerHTML = node.innerHTML;

          setTimeout(() => {
            iframe.contentWindow?.focus();
            iframe.contentWindow?.print();
            document.body.removeChild(iframe);
          }, 500);
        } else {
          document.body.removeChild(iframe);
        }
      }
    };

    return (
      <div className="relative group">
        <button
          type="button"
          className="h-8 w-8 flex items-center justify-center rounded-lg text-[#7C7B7B] bg-[#ECF0FF]"
          onClick={handlePrint}
        >
          <PrintIcon size={16} />
        </button>
        {/* Tooltip hiển thị khi hover */}
        <div className="absolute left-1/2 -translate-x-1/2 bottom-full mb-2 px-2 py-1 rounded bg-black text-white text-xs whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-10 shadow-lg">
          In Vé
        </div>
        {/* Vùng ẩn để in */}
        <div className="hidden">
          <div className="max-h-[80vh] p-3 overflow-y-auto" ref={printRef}>
            <TicketPreview ticket={ticket} employeeName={employeeName} />
          </div>
        </div>
      </div>
    );
  }
);

// Component cho dropdown filter
const FilterDropdown = ({
  value,
  onValueChange,
  placeholder,
  options,
}: {
  value: string;
  onValueChange: (value: string) => void;
  placeholder: string;
  options: { value: string; label: string; color?: string }[];
}) => {
  // Tính toán width dựa trên độ dài text dài nhất
  // const maxLabelLength = Math.max(...options.map((opt) => opt.label.length));
  // const dynamicWidth = Math.max(maxLabelLength * 8 + 80, 120); // 8px per character + padding, min 120px

  return (
    <Select onValueChange={onValueChange} value={value}>
      <SelectTrigger
        className="rounded-lg px-4 py-2 bg-white border border-gray-200 text-gray-700 flex items-center justify-between"
        // style={{
        //   minWidth: minWidth === "auto" ? `${dynamicWidth}px` : minWidth,
        //   width: minWidth === "auto" ? `${dynamicWidth}px` : "auto",
        // }}
      >
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent
        className="bg-white rounded-lg shadow-lg border mt-1 z-50"
        // style={{
        //   minWidth: minWidth === "auto" ? `${dynamicWidth}px` : minWidth,
        // }}
        avoidCollisions={false}
      >
        {options.map((opt) => (
          <SelectItem
            key={opt.value}
            value={opt.value}
            className={cn(
              "px-4 py-2 text-sm cursor-pointer hover:bg-gray-100",
              opt.color
            )}
          >
            <span>{opt.label}</span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};

// Component cho search input
const SearchInput = ({
  value,
  onChange,
  onSearch,
  onKeyPress,
  placeholder,
}: {
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onSearch: () => void;
  onKeyPress: (e: React.KeyboardEvent) => void;
  placeholder: string;
}) => (
  <div className="relative flex-1 min-w-[400px]">
    <Input
      value={value}
      onChange={onChange}
      onKeyPress={onKeyPress}
      placeholder={placeholder}
      className="pl-10 rounded-xl bg-white h-10"
    />
    <button
      onClick={onSearch}
      className="absolute left-3 top-[18px] h-5 w-5 -translate-y-1/2"
      title="Tìm kiếm"
    >
      <SearchIcon className="text-gray-400" />
    </button>
  </div>
);

// Component cho date picker
const DatePicker = ({
  dateRange,
  setDateRange,
  showDatePicker,
  onToggle,
  onChange,
  dateInputRef,
  datePickerRef,
  currentDateRange,
}: {
  dateRange: any[];
  setDateRange: (range: any[]) => void;
  showDatePicker: boolean;
  onToggle: () => void;
  onChange: (ranges: any) => void;
  dateInputRef: any;
  datePickerRef: React.RefObject<HTMLDivElement | null>;
  currentDateRange: any[];
}) => {
  const handleStartDateSelect = (date: Date | undefined) => {
    if (date) {
      setDateRange([
        { startDate: date, endDate: dateRange[0].endDate, key: "selection" },
      ]);
    }
  };

  const handleEndDateSelect = (date: Date | undefined) => {
    if (date) {
      const newRange = {
        startDate: dateRange[0].startDate,
        endDate: date,
        key: "selection",
      };
      setDateRange([newRange]);
    }
  };

  const handleToday = () => {
    const today = new Date();
    setDateRange([{ startDate: today, endDate: today, key: "selection" }]);
  };

  const handleApply = () => {
    if (dateRange[0].startDate && dateRange[0].endDate) {
      // Áp dụng tempDateRange (dateRange trong component này) vào dateRange thực tế
      onChange({ selection: dateRange[0] });
      onToggle();
      // Reset về trang 1 khi apply date range mới
      if (typeof window !== "undefined") {
        // Trigger page reset thông qua custom event
        window.dispatchEvent(new CustomEvent("dateRangeApplied"));
      }
    }
  };

  const handleCancel = () => {
    // Reset tempDateRange về dateRange hiện tại khi cancel
    setDateRange(currentDateRange);
    onToggle();
  };

  return (
    <div className="relative">
      <button
        type="button"
        ref={dateInputRef}
        onClick={onToggle}
        className="rounded-lg pl-10 bg-white min-w-[170px] text-gray-700 h-10 flex items-center w-full border border-gray-200"
      >
        <span className="absolute left-0 top-1/2 text-center rounded-l-lg -translate-y-1/2 h-10 w-10 bg-[#EDEDED] p-3 text-gray-400 pointer-events-none">
          <CalenderIcon />
        </span>
        <span className="mr-3 text-left truncate">
          {currentDateRange[0].startDate && currentDateRange[0].endDate
            ? currentDateRange[0].startDate.getTime() ===
              currentDateRange[0].endDate.getTime()
              ? format(currentDateRange[0].startDate, "dd/MM/yyyy")
              : `${format(currentDateRange[0].startDate, "dd/MM/yyyy")} - ${format(currentDateRange[0].endDate, "dd/MM/yyyy")}`
            : "Chọn thời gian"}
        </span>
      </button>
      {showDatePicker && (
        <div
          ref={datePickerRef}
          className="absolute z-50 top-12 -left-40 bg-white shadow-lg rounded-xl p-4 min-w-[600px]"
        >
          {/* Header hiển thị range đã chọn */}
          <div className="text-sm font-medium text-gray-700 text-start">
            {dateRange[0].startDate && dateRange[0].endDate
              ? `Từ ngày: ${format(dateRange[0].startDate, "dd/MM/yyyy")} - Đến ngày: ${format(dateRange[0].endDate, "dd/MM/yyyy")}`
              : "Chọn khoảng thời gian"}
          </div>

          <div className="flex gap-2">
            {/* From Date Picker */}
            <div className="flex-1">
              <DayPicker
                mode="single"
                selected={dateRange[0].startDate}
                onSelect={handleStartDateSelect}
                locale={vi}
                className="border rounded-lg p-2"
                classNames={{
                  months: "flex flex-col",
                  month: "space-y-4",
                  caption:
                    "flex justify-center pt-1 relative items-center text-sm font-medium",
                  caption_label: "text-sm font-medium",
                  nav: "space-x-1 flex items-center",
                  nav_button:
                    "h-7 w-7 bg-transparent p-0 opacity-50 hover:opacity-100 rounded-md",
                  nav_button_previous: "absolute left-1",
                  nav_button_next: "absolute right-1",
                  table: "w-full border-collapse space-y-1",
                  head_row: "flex",
                  head_cell:
                    "text-gray-500 rounded-md w-8 font-normal text-[0.8rem]",
                  row: "flex w-full mt-2",
                  cell: "text-center text-sm p-0 relative [&:has([aria-selected])]:bg-accent first:[&:has([aria-selected])]:rounded-l-md last:[&:has([aria-selected])]:rounded-r-md focus-within:relative focus-within:z-20",
                  day: "h-8 w-8 p-0 font-normal aria-selected:opacity-100 rounded-md hover:bg-gray-100",
                  day_selected:
                    "bg-blue-500 text-white hover:bg-blue-600 focus:bg-blue-500",
                  day_today: "bg-blue-100 text-blue-800",
                  day_outside: "text-gray-400 opacity-50",
                  day_disabled: "text-gray-400 opacity-50",
                  day_range_middle:
                    "aria-selected:bg-accent aria-selected:text-accent-foreground",
                  day_hidden: "invisible",
                }}
              />
            </div>

            {/* To Date Picker */}
            <div className="flex-1">
              <DayPicker
                mode="single"
                selected={dateRange[0].endDate}
                onSelect={handleEndDateSelect}
                disabled={(date) =>
                  date < (dateRange[0].startDate || new Date())
                }
                locale={vi}
                className="border rounded-lg p-2"
                classNames={{
                  months: "flex flex-col",
                  month: "space-y-4",
                  caption:
                    "flex justify-center pt-1 relative items-center text-sm font-medium",
                  caption_label: "text-sm font-medium",
                  nav: "space-x-1 flex items-center",
                  nav_button:
                    "h-7 w-7 bg-transparent p-0 opacity-50 hover:opacity-100 rounded-md",
                  nav_button_previous: "absolute left-1",
                  nav_button_next: "absolute right-1",
                  table: "w-full border-collapse space-y-1",
                  head_row: "flex",
                  head_cell:
                    "text-gray-500 rounded-md w-8 font-normal text-[0.8rem]",
                  row: "flex w-full mt-2",
                  cell: "text-center text-sm p-0 relative [&:has([aria-selected])]:bg-accent first:[&:has([aria-selected])]:rounded-l-md last:[&:has([aria-selected])]:rounded-r-md focus-within:relative focus-within:z-20",
                  day: "h-8 w-8 p-0 font-normal aria-selected:opacity-100 rounded-md hover:bg-gray-100",
                  day_selected:
                    "bg-blue-500 text-white hover:bg-blue-600 focus:bg-blue-500",
                  day_today: "bg-blue-100 text-blue-800",
                  day_outside: "text-gray-400 opacity-50",
                  day_disabled: "text-gray-400 opacity-50",
                  day_range_middle:
                    "aria-selected:bg-accent aria-selected:text-accent-foreground",
                  day_hidden: "invisible",
                }}
              />
            </div>
          </div>

          {/* Footer buttons */}
          <div className="flex justify-between items-center pt-3 border-t border-gray-200">
            <button
              onClick={handleToday}
              className="px-4 py-2 text-sm font-semibold text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-md transition-colors"
            >
              Hôm nay
            </button>
            <div className="flex gap-2">
              <button
                onClick={handleCancel}
                className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-md transition-colors"
              >
                Bỏ qua
              </button>
              <button
                onClick={handleApply}
                disabled={!dateRange[0].startDate || !dateRange[0].endDate}
                className="px-4 py-2 text-sm text-white bg-blue-500 hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed rounded-md transition-colors"
              >
                Áp dụng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Component cho reset button
const ResetButton = ({ onReset }: { onReset: () => void }) => (
  <Button
    type="button"
    variant="outline"
    className="ml-2 flex items-center gap-2"
    onClick={onReset}
  >
    <RefreshCw className="w-4 h-4" />
    Làm mới
  </Button>
);

// Hàm tính tổng total_qr_amount từ tất cả employee
const calculateTotalQrAmount = (byEmployee: any[] | undefined): number => {
  if (!byEmployee || !Array.isArray(byEmployee)) return 0;

  return byEmployee.reduce((total, employee) => {
    return total + Number(employee?.total_qr_amount ?? 0);
  }, 0);
};

// Hàm tính tổng total_cash_amount từ tất cả employee
const calculateTotalCashAmount = (byEmployee: any[] | undefined): number => {
  if (!byEmployee || !Array.isArray(byEmployee)) return 0;

  return byEmployee.reduce((total, employee) => {
    return total + Number(employee?.total_cash_amount ?? 0);
  }, 0);
};

// Main component for the booked tickets page
const BookedPage = () => {
  // State cho filter bar
  const [searchInput, setSearchInput] = useState("");
  const [searchValue, setSearchValue] = useState("");
  const [status, setStatus] = useState("");
  const [sale_channel, setSaleChannel] = useState("counter");
  const [retailer, setRetailer] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [limit] = useState(20); // Số item trên mỗi trang

  // Set default date range to today
  const today = new Date();
  const [dateRange, setDateRange] = useState([
    {
      startDate: today,
      endDate: today,
      key: "selection",
    },
  ]);
  // State tạm thời cho date picker, chỉ áp dụng khi ấn "Áp dụng"
  const [tempDateRange, setTempDateRange] = useState([
    {
      startDate: today,
      endDate: today,
      key: "selection",
    },
  ]);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const dateInputRef = useRef(null);
  const datePickerRef = useRef<HTMLDivElement>(null);

  // Get statistics data using the same date range as tickets
  // const employee_id =
  //   typeof window !== "undefined"
  //     ? localStorage.getItem("user_id") || undefined
  //     : undefined;

  // Tạo object filterParams chỉ chứa các key có giá trị
  const filterParams: Record<string, any> = {};
  if (searchValue) filterParams.search = searchValue;
  if (status && status !== "all") filterParams.status = status;
  if (sale_channel && sale_channel !== "all")
    filterParams.sale_channel = sale_channel;
  if (retailer && retailer !== "all")
    filterParams.issued_by_employee_id = retailer;
  // if (!retailer || retailer === "all") {
  //   filterParams.issued_by_employee_id = employee_id;
  // }

  // Thêm pagination params
  filterParams.page = currentPage;
  filterParams.limit = limit;

  // Always include date range (defaults to today)
  const { startDate, endDate } = dateRange[0];
  if (startDate && endDate) {
    filterParams.created_at_start = format(startDate, "yyyy-MM-dd");
    filterParams.created_at_end = format(endDate, "yyyy-MM-dd");
  }

  const { data: tickets, isLoading, isError, error } = useTickets(filterParams);
  const { data: retailers, isLoading: isLoadingRetailers } = useRetailers();

  const table = useReactTable({
    data: tickets?.tickets || [],
    columns,
    getCoreRowModel: getCoreRowModel(),
    // Không dùng getPaginationRowModel vì đã dùng server-side pagination
    initialState: {
      pagination: {
        pageSize: limit, // Set pageSize = limit để hiển thị đúng số item
      },
    },
    // Disable pagination của table vì đã dùng server-side pagination
    manualPagination: true,
    pageCount: tickets?.totalPages || 1,
  });

  const {
    data: statistics,
    isLoading: isLoadingStatistics,
    isError: isErrorStatistics,
    error: errorStatistics,
  } = useOrderStatistics({
    search: filterParams.search,
    start_date: filterParams.created_at_start,
    end_date: filterParams.created_at_end,
    employee_id: retailer && retailer !== "all" ? retailer : undefined,
    ticket_issuer_id: retailer && retailer !== "all" ? retailer : undefined,
    sale_channel: "counter",
  });

  // Hàm xử lý search
  const handleSearch = () => {
    // Trim space đầu và cuối của searchInput trước khi search
    const trimmedSearchInput = searchInput.trim();
    setSearchValue(trimmedSearchInput);
    setCurrentPage(1); // Reset về trang 1 khi search
  };

  // Xử lý khi nhấn Enter
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  // Bỏ các useEffect debounce cũ

  // Khi ấn "Áp dụng", set dateRange thực tế từ tempDateRange
  const handleRangeChange = (ranges: any) => {
    setDateRange([ranges.selection]);
    // Không reset page ở đây, chỉ khi apply mới reset
  };

  // Đóng DateRange khi click ngoài popup
  useClickOutside(datePickerRef as React.RefObject<HTMLElement>, () => {
    setShowDatePicker(false);
  });

  // Listen for date range applied event to reset page
  React.useEffect(() => {
    const handleDateRangeApplied = () => {
      setCurrentPage(1);
    };

    window.addEventListener("dateRangeApplied", handleDateRangeApplied);
    return () => {
      window.removeEventListener("dateRangeApplied", handleDateRangeApplied);
    };
  }, []);

  // Sync tempDateRange với dateRange khi mở date picker
  React.useEffect(() => {
    if (showDatePicker) {
      setTempDateRange(dateRange);
    }
  }, [showDatePicker, dateRange]);

  // Xử lý thay đổi trang
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  if (isLoading) {
    return <div className="p-4 text-center">Đang tải danh sách vé...</div>;
  }

  if (isError) {
    return (
      <div className="p-4 text-center text-red-500">
        Lỗi khi tải dữ liệu: {error?.message}
      </div>
    );
  }

  return (
    <div className="p-6 bg-gray-50">
      <div className="mb-5">
        <h1 className="text-3xl font-extrabold text-gray-800 mb-5">
          Danh sách vé đã đặt
        </h1>

        {/* Filter bar giống Figma */}
        <div className="flex gap-3 mb-3 items-center w-full max-w-5xl">
          <SearchInput
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            onSearch={handleSearch}
            onKeyPress={handleKeyPress}
            placeholder="Tìm theo Mã vé, Tên khách hàng hoặc số điện thoại"
          />

          {/* Dropdown Trạng thái */}
          <FilterDropdown
            value={status}
            onValueChange={setStatus}
            placeholder="Trạng thái"
            options={statusOptions}
          />

          {/* Dropdown Kênh bán */}
          <FilterDropdown
            value={sale_channel}
            onValueChange={setSaleChannel}
            placeholder="Kênh bán"
            options={[
              { value: "all", label: "Tất cả" },
              { value: "counter", label: "Vé Offline" },
              { value: "online", label: "Vé Online" },
            ]}
          />

          {/* Dropdown Nhà bán lẻ */}
          <FilterDropdown
            value={retailer}
            onValueChange={setRetailer}
            placeholder="Người bán"
            options={[
              { value: "all", label: "Tất cả" },
              ...(isLoadingRetailers
                ? []
                : retailers?.map((retailerOption) => ({
                    value: retailerOption.id,
                    label: retailerOption.fullName,
                  })) || []),
            ]}
          />

          {/* Date picker */}
          <DatePicker
            dateRange={tempDateRange}
            setDateRange={setTempDateRange}
            showDatePicker={showDatePicker}
            onToggle={() => setShowDatePicker((v) => !v)}
            onChange={handleRangeChange}
            dateInputRef={dateInputRef}
            datePickerRef={datePickerRef}
            currentDateRange={dateRange}
          />

          {/* Nút làm mới filter */}
          <ResetButton
            onReset={() => {
              setSearchInput("");
              setSearchValue("");
              setStatus("all");
              setSaleChannel("");
              setRetailer("all");
              setDateRange([
                { startDate: today, endDate: today, key: "selection" },
              ]);
            }}
          />
        </div>

        {/* Tổng doanh thu - simplified without separate date picker */}
        {sale_channel === "counter" && (
          <div>
            {isLoadingStatistics ? (
              <div className="p-4 text-center">Đang tải thống kê...</div>
            ) : isErrorStatistics ? (
              <div className="p-4 text-center text-red-500">
                Lỗi khi tải thống kê: {errorStatistics?.message}
              </div>
            ) : statistics ? (
              <div
                className="flex items-center gap-6 bg-white rounded-lg px-4 py-2 overflow-x-auto"
                style={{
                  boxShadow: "0px 0px 10px 0px rgba(132, 132, 132, 0.15)",
                }}
              >
                <span className="text-[#747474] font-medium text-base ml-2">
                  Tổng vé{" "}
                  <span className="text-[#2D5BFF] font-bold">
                    {statistics.total_tickets_issued?.toLocaleString?.() ?? "-"}
                  </span>
                </span>
                {/* Tổng doanh thu */}
                <div className="border-l border-[#E0E0E0] h-6 mx-4" />
                <span className="text-[#747474] font-medium text-base">
                  Tổng doanh thu{" "}
                  <span className="text-[#FF7F37] font-bold">
                    {formatPrice(Number(statistics.total_amount ?? 0))}
                  </span>
                </span>
                {/* Chuyển khoản */}
                <div className="border-l border-[#E0E0E0] h-6 mx-4" />
                <span className="text-[#747474] font-medium text-base">
                  Chuyển khoản{" "}
                  <span className="text-[#FF7F37] font-bold">
                    {formatPrice(
                      calculateTotalQrAmount(statistics.by_employee)
                    )}
                  </span>
                </span>
                {/* Tiền mặt */}
                <div className="border-l border-[#E0E0E0] h-6 mx-4" />
                <span className="text-[#747474] font-medium text-base">
                  Tiền mặt{" "}
                  <span className="text-[#FF7F37] font-bold">
                    {formatPrice(
                      calculateTotalCashAmount(statistics.by_employee)
                    )}
                  </span>
                </span>
              </div>
            ) : (
              // Fallback: dùng tickets nếu chưa có statistics
              <div
                className="flex items-center gap-6 bg-white rounded-lg px-4 py-2 shadow-xl overflow-x-auto"
                style={{
                  boxShadow: "0px 0px 10px 0px rgba(132, 132, 132, 0.15)",
                }}
              >
                <span className="text-[#747474] font-medium text-base ml-2">
                  Tổng vé{" "}
                  <span className="text-[#2D5BFF] font-bold">
                    {tickets?.tickets.length.toLocaleString()}
                  </span>
                </span>
                {/* Tổng doanh thu */}
                <div className="border-l border-[#E0E0E0] h-6 mx-4" />
                <span className="text-[#747474] font-medium text-base">
                  Tổng doanh thu{" "}
                  <span className="text-[#FF7F37] font-bold">
                    {formatPrice(
                      tickets?.tickets.reduce(
                        (sum: number, t: Ticket) =>
                          sum + (Number(t.price) || 0),
                        0
                      )
                    )}
                  </span>
                </span>
                {/* Chuyển khoản */}
                <div className="border-l border-[#E0E0E0] h-6 mx-4" />
                <span className="text-[#747474] font-medium text-base">
                  Chuyển khoản{" "}
                  <span className="text-[#FF7F37] font-bold">
                    {formatPrice(
                      tickets?.tickets
                        .filter((t: Ticket) => t.sale_channel === "online")
                        .reduce(
                          (sum: number, t: Ticket) =>
                            sum + (Number(t.price) || 0),
                          0
                        )
                    )}
                  </span>
                </span>
                {/* Tiền mặt */}
                <div className="border-l border-[#E0E0E0] h-6 mx-4" />
                <span className="text-[#747474] font-medium text-base">
                  Tiền mặt{" "}
                  <span className="text-[#FF7F37] font-bold">
                    {formatPrice(
                      tickets?.tickets
                        .filter((t: Ticket) => t.sale_channel === "counter")
                        .reduce(
                          (sum: number, t: Ticket) =>
                            sum + (Number(t.price) || 0),
                          0
                        )
                    )}
                  </span>
                </span>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="bg-white rounded-lg shadow-md w-full overflow-x-auto overflow-y-auto max-h-[calc(100vh-330px)]">
        <table className="w-full min-w-[900px] text-sm">
          <thead className="bg-gray-100 sticky top-0 z-10">
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <th
                    key={header.id}
                    className="px-4 py-3 text-left font-bold text-gray-600 whitespace-nowrap"
                  >
                    {flexRender(
                      header.column.columnDef.header,
                      header.getContext()
                    )}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody className="divide-y divide-gray-200">
            {table.getRowModel().rows.map((row) => (
              <tr key={row.id}>
                {row.getVisibleCells().map((cell) => (
                  <td key={cell.id} className="px-4 py-3 whitespace-nowrap">
                    {/* Sử dụng flexRender để hỗ trợ cell là function hoặc string */}
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex justify-end">
        <Pagination
          currentPage={tickets?.page || 1}
          totalPages={tickets?.totalPages || 1}
          onPageChange={handlePageChange}
          className="mt-6"
        />
      </div>
    </div>
  );
};

export const Route = createFileRoute("/booked")({
  component: BookedPage,
});

export default BookedPage;
