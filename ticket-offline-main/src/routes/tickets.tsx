import React, { useState, useMemo } from "react";
import { createFileRoute } from "@tanstack/react-router";
import TicketSearchForm from "../components/TicketSearchForm";
import TicketInfoSidebar from "../components/TicketInfoSidebar";
import { useSearchBusSchedules } from "~/features/booking/hooks/useBusSchedules";
import { NotTicketIcon } from "~/components/icons";
import {
  usePlacesOnDemand,
  usePlacesWithSchedules,
} from "~/features/booking/hooks/usePlaces";
import { Place } from "~/features/booking/api/places.types";
import { UseQueryResult } from "@tanstack/react-query";
import PopularPlaceCard from "~/components/tickets/PopularPlaceCard";
import TicketCard from "~/components/tickets/TicketCard";

// Tabs + Filter UI theo Figma
const TicketTabsAndFilter = React.memo(
  ({
    isRoundTrip,
    activeTab,
    onTabChange,
    filter,
    onFilterChange,
    countDeparture,
    countReturn,
  }: {
    isRoundTrip: boolean;
    activeTab: "departure" | "return";
    onTabChange: (tab: "departure" | "return") => void;
    filter: "earliest" | "cheapest";
    onFilterChange: (filter: "earliest" | "cheapest") => void;
    countDeparture: number;
    countReturn: number;
  }) => (
    <div className="flex items-center justify-between px-4 pt-4">
      {/* Tabs */}
      <div className="flex gap-2">
        <button
          className={`relative px-4 py-2 font-bold text-sm leading-[18px] rounded-t-lg transition-all ${
            activeTab === "departure"
              ? "text-[#181818] border-b-2 border-[#2D5BFF]"
              : "text-[#5C5C5C] bg-transparent"
          }`}
          onClick={() => onTabChange("departure")}
        >
          Chuyến đi
          <span className="ml-2 inline-block bg-[#FF7F37] text-white text-xs font-bold rounded px-1.5 py-0.5 align-middle">
            {countDeparture}
          </span>
        </button>
        {isRoundTrip && (
          <button
            className={`relative px-4 py-2 font-bold text-sm leading-[18px]  rounded-t-lg transition-all ${
              activeTab === "return"
                ? "text-[#181818] border-b-2 border-[#2D5BFF]"
                : "text-[#5C5C5C] bg-transparent"
            }`}
            onClick={() => onTabChange("return")}
          >
            Chuyến về
            <span className="ml-2 inline-block bg-[#FF7F37] text-white text-xs font-bold rounded px-1.5 py-0.5 align-middle">
              {countReturn}
            </span>
          </button>
        )}
      </div>
      {/* Filter */}
      <div className="flex gap-2">
        <button
          className={`flex items-center gap-1 px-4 py-2 rounded-lg font-bold text-base transition-all border ${
            filter === "earliest"
              ? "bg-[#F8F8F8] border-[#2D5BFF] text-[#2D5BFF]"
              : "bg-[#F8F8F8] border-transparent text-[#181818]"
          }`}
          onClick={() => onFilterChange("earliest")}
        >
          Chuyến sớm nhất
          <span className="ml-1">↓</span>
        </button>
        <button
          className={`flex items-center gap-1 px-4 py-2 rounded-lg font-bold text-base transition-all border ${
            filter === "cheapest"
              ? "bg-[#F8F8F8] border-[#2D5BFF] text-[#2D5BFF]"
              : "bg-[#F8F8F8] border-transparent text-[#181818]"
          }`}
          onClick={() => onFilterChange("cheapest")}
        >
          Giá thấp nhất
          <span className="ml-1">↓</span>
        </button>
      </div>
    </div>
  )
);

// Trang chính
const TicketListPage = () => {
  const { data: places = [] }: UseQueryResult<Place[], Error> =
    usePlacesOnDemand();

  const {
    data: placesWithSchedules = [],
    isLoading: isLoadingPlacesWithSchedules,
    error: errorPlacesWithSchedules,
  } = usePlacesWithSchedules();

  const [searchParams, setSearchParams] = useState<any | null>(null);

  // State cho tab và filter
  const [activeTab, setActiveTab] = useState<"departure" | "return">(
    "departure"
  );
  const [filter, setFilter] = useState<"earliest" | "cheapest">("earliest");

  // Nếu là khứ hồi, gọi API 2 lần: 1 lần cho chiều đi, 1 lần cho chiều về (đảo from/to)
  const isRoundTrip = !!searchParams?.isRoundTrip;
  const {
    data: ticketsDeparture = [],
    isLoading: isLoadingDeparture,
    isError: isErrorDeparture,
    error: errorDeparture,
  } = useSearchBusSchedules(
    searchParams &&
      searchParams.fromPlaceId &&
      searchParams.toPlaceId &&
      searchParams.departureDate &&
      searchParams.numTickets
      ? {
          fromPlaceId: searchParams.fromPlaceId,
          toPlaceId: searchParams.toPlaceId,
          departureDate: searchParams.departureDate,
          numTickets: searchParams.numTickets,
        }
      : null,
    !!searchParams &&
      !!searchParams.fromPlaceId &&
      !!searchParams.toPlaceId &&
      !!searchParams.departureDate &&
      !!searchParams.numTickets
  );
  const {
    data: ticketsReturn = [],
    isLoading: isLoadingReturn,
    isError: isErrorReturn,
    error: errorReturn,
  } = useSearchBusSchedules(
    isRoundTrip && searchParams && searchParams.returnDate
      ? {
          fromPlaceId: searchParams.toPlaceId,
          toPlaceId: searchParams.fromPlaceId,
          departureDate: searchParams.returnDate,
          numTickets: searchParams.numTickets,
        }
      : null,
    !!isRoundTrip && !!searchParams && !!searchParams.returnDate
  );
  // Gộp vé, gắn type cho từng chiều
  const tickets = useMemo(
    () => [
      ...ticketsDeparture.map((t: any) => ({ ...t, type: "departure" })),
      ...ticketsReturn.map((t: any) => ({ ...t, type: "return" })),
    ],
    [ticketsDeparture, ticketsReturn]
  );
  const isLoading = isLoadingDeparture || isLoadingReturn;
  const isError = isErrorDeparture || isErrorReturn;
  const error = errorDeparture || errorReturn;

  // Tách vé chiều đi/chiều về
  const ticketsDepartureList = useMemo(
    () => tickets.filter((t: any) => t.type !== "return"),
    [tickets]
  );
  const ticketsReturnList = useMemo(
    () => tickets.filter((t: any) => t.type === "return"),
    [tickets]
  );

  // Sắp xếp vé theo filter
  const sortTickets = (arr: any[]) => {
    if (filter === "earliest") {
      // Sắp xếp theo thời gian xuất phát tăng dần
      return [...arr].sort((a, b) => {
        if (!a.departure_time || !b.departure_time) return 0;
        return a.departure_time.localeCompare(b.departure_time);
      });
    }
    if (filter === "cheapest") {
      // Sắp xếp theo giá vé tăng dần
      return [...arr].sort((a, b) => {
        const priceA = a?.dropoffs?.[0]?.ticket_price || 0;
        const priceB = b?.dropoffs?.[0]?.ticket_price || 0;
        return priceA - priceB;
      });
    }
    return arr;
  };

  // State lưu vé đã chọn cho chiều đi/về
  const [selectedTickets, setSelectedTickets] = useState<{
    departure?: any;
    return?: any;
  }>({});

  // State quản lý card đang mở rộng
  const [expandedPlaceId, setExpandedPlaceId] = useState<string | null>(null);

  // Xử lý chọn/bỏ chọn vé
  const handleSelectTicket = (ticket: any) => {
    if (ticket.type === "return") {
      setSelectedTickets((prev) =>
        prev.return && prev.return.id === ticket.id
          ? { ...prev, return: undefined }
          : { ...prev, return: ticket }
      );
    } else {
      setSelectedTickets((prev) =>
        prev.departure && prev.departure.id === ticket.id
          ? { ...prev, departure: undefined }
          : { ...prev, departure: ticket }
      );
    }
  };

  // Tính tổng tiền các vé đã chọn
  const totalAmount =
    (selectedTickets.departure?.dropoffs?.[0]?.ticket_price || 0) +
    (selectedTickets.return?.dropoffs?.[0]?.ticket_price || 0);

  // Xử lý tìm kiếm chuyến xe (từ search-form)
  const handleSearch = (params: any) => {
    // Chỉ set params khi đủ thông tin cần thiết
    if (
      params &&
      params.fromPlaceId &&
      params.toPlaceId &&
      params.departureDate &&
      params.numTickets
    ) {
      setSearchParams({
        fromPlaceId: Number(params.fromPlaceId),
        toPlaceId: Number(params.toPlaceId),
        departureDate: params.departureDate,
        numTickets: Number(params.numTickets),
        returnDate: params.returnDate,
        isRoundTrip: params.isRoundTrip,
        // Có thể truyền thêm các filter khác nếu cần
      });
    } else {
      setSearchParams(null);
    }
  };

  // Lấy danh sách vé theo tab
  const ticketsToShowHandle = useMemo(() => {
    return activeTab === "departure"
      ? sortTickets(ticketsDepartureList)
      : sortTickets(ticketsReturnList);
  }, [activeTab, ticketsDepartureList, ticketsReturnList, filter]);

  const ticketsToShow = ticketsToShowHandle.flatMap((schedule) => {
    return schedule?.dropoffs?.map((dropoff: any) => ({
      ...schedule,
      bus_schedule_id: schedule.id,
      dropoffs: [dropoff], // giữ mỗi lần một dropoff
      id: `${schedule.id}_${dropoff.id}`, // id giả để đảm bảo duy nhất
    }));
  });

  const renderTicketList = () => {
    if (!searchParams) {
      if (isLoadingPlacesWithSchedules) {
        return (
          <div className="text-center text-gray-400 py-10 animate-pulse">
            Đang tải dữ liệu...
          </div>
        );
      }
      if (errorPlacesWithSchedules) {
        return (
          <div className="text-center text-red-500 py-10">
            Đã xảy ra lỗi khi tải dữ liệu.
            <div className="text-xs mt-2">
              {errorPlacesWithSchedules?.message || ""}
            </div>
          </div>
        );
      }
      return (
        <div
          className="flex flex-col gap-2 p-2"
          onClick={() => setExpandedPlaceId(null)}
        >
          {placesWithSchedules[0]?.arrival_place_groups?.map((place: any) => {
            const placeId = String(place.arrival_place_id);
            return (
              <div key={placeId} onClick={(e) => e.stopPropagation()}>
                <PopularPlaceCard
                  place={place}
                  selectedTickets={selectedTickets}
                  onSelectTicket={handleSelectTicket}
                  isExpanded={expandedPlaceId === placeId}
                  onExpand={() => {
                    if (expandedPlaceId !== placeId) {
                      setSelectedTickets({}); // Bỏ chọn vé khi chọn card khác
                    }
                    setExpandedPlaceId(
                      expandedPlaceId === placeId ? null : placeId
                    );
                  }}
                />
              </div>
            );
          })}
        </div>
      );
    }
    if (isLoading) {
      return (
        <div className="text-center text-gray-400 py-10 animate-pulse">
          Đang tải dữ liệu...
        </div>
      );
    }
    if (isError) {
      return (
        <div className="text-center text-red-500 py-10">
          Đã xảy ra lỗi khi tải dữ liệu.
          <div className="text-xs mt-2">{error?.message || ""}</div>
        </div>
      );
    }
    if (ticketsToShow.length === 0) {
      return (
        <div className="flex flex-col items-center justify-center text-gray-500 py-10">
          <NotTicketIcon />
          <p>Không có chuyến xe phù hợp</p>
        </div>
      );
    }
    return (
      <div className="h-full">
        <TicketTabsAndFilter
          isRoundTrip={isRoundTrip}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          filter={filter}
          onFilterChange={setFilter}
          countDeparture={ticketsDepartureList.length}
          countReturn={ticketsReturnList.length}
        />
        <div className="flex flex-col gap-2 p-2">
          {ticketsToShow.map((ticket: any) => (
            <TicketCard
              key={ticket.id}
              ticket={ticket}
              onSelect={handleSelectTicket}
              isSelected={
                ticket.type === "return"
                  ? selectedTickets.return?.id === ticket.id
                  : selectedTickets.departure?.id === ticket.id
              }
            />
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="h-full bg-[#F8F8F8] flex flex-col items-center">
      <div className="w-full flex gap-6 p-5">
        <div className="flex-1 flex flex-col gap-6">
          <div className="sticky top-0 z-20 bg-white shadow-lg rounded-xl p-3">
            <TicketSearchForm onSearch={handleSearch} places={places} />
          </div>

          <div className="w-full p-0">
            {/* Danh sách vé dạng card */}

            {renderTicketList()}
          </div>
        </div>
        <TicketInfoSidebar
          departure={selectedTickets.departure}
          returnTicket={selectedTickets.return}
          total={totalAmount}
          searchParams={searchParams}
          departureList={ticketsDepartureList}
          returnList={ticketsReturnList}
          setSelectedTickets={setSelectedTickets}
          setSearchParams={setSearchParams}
        />
      </div>
    </div>
  );
};

export const Route = createFileRoute("/tickets")({
  component: TicketListPage,
});

export default TicketListPage;
