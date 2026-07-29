import React, { useMemo } from "react";
import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { RadioBlueIcon, ArrowIcon, RadioWhiteIcon } from "./icons";
import {
  DatePicker,
  type DatePickerRef,
} from "~/shared/components/date-picker";
import {
  LocationCombobox,
  type LocationComboboxRef,
} from "~/shared/components/LocationCombobox";
import { useSearchForm } from "~/contexts/SearchFormContext";
import { format } from "date-fns";
import { Place } from "~/features/booking/api/places.types";

// Danh sách điểm đến hardcode (có thể lấy từ API sau)

// Component: Form tìm chuyến xe UI giống Figma
const TicketSearchForm = React.memo(
  ({
    onSearch,
    places,
  }: {
    onSearch: (params: any) => void;
    places: Place[];
  }) => {
    const toLocationRef = React.useRef<LocationComboboxRef | null>(null);
    const fromLocationRef = React.useRef<LocationComboboxRef | null>(null);
    const departureDatePickerRef = React.useRef<DatePickerRef | null>(null);
    const returnDatePickerRef = React.useRef<DatePickerRef | null>(null);

    const {
      state,
      setFromLocation,
      setToLocation,
      setDepartureDate,
      setReturnDate,
      errors,
      touched,
      setIsRoundTrip,
    } = useSearchForm();

    const filteredToPlaces = useMemo(
      () =>
        places.filter((place: Place) =>
          place.name.toLowerCase().includes(state.toLocation.toLowerCase())
        ),
      [places, state.toLocation]
    );

    const departureDate = state.departureDate
      ? new Date(state.departureDate)
      : undefined;

    const returnDate = state.returnDate
      ? new Date(state.returnDate)
      : undefined;

    // Set mặc định ngày đi là hôm nay nếu chưa có
    React.useEffect(() => {
      if (!state.departureDate) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        setDepartureDate(format(today, "yyyy-MM-dd"));
      }
    }, [state.departureDate, setDepartureDate]);

    // Date validation functions
    const today = new Date();
    today.setHours(0, 0, 0, 0); // Reset time to start of day for accurate comparison

    // Disable dates before today for departure date
    const isDepartureDateDisabled = React.useCallback(
      (date: Date) => {
        return date < today;
      },
      [today]
    );

    const isReturnDateDisabled = React.useCallback(
      (date: Date) => {
        if (!departureDate) return date < today;
        const departureDateOnly = new Date(departureDate);
        departureDateOnly.setHours(0, 0, 0, 0);
        return date <= departureDateOnly;
      },
      [departureDate, today]
    );

    // Đảo chiều đi/đến: swap fromLocation và toLocation nếu cả 2 đều có
    const handleSwap = () => {
      if (!state.fromLocation || !state.toLocation) return;
      const oldFrom = state.fromLocation;
      const oldTo = state.toLocation;
      setFromLocation(oldTo);
      setToLocation(oldFrom);
    };

    const handleToLocationAutoOpen = React.useCallback(() => {
      if (!state.fromLocation && fromLocationRef.current) {
        setTimeout(() => {
          fromLocationRef.current?.openDropdown();
        }, 100);
      }
    }, [state.fromLocation]);

    const handleFromLocationAutoOpen = React.useCallback(() => {
      if (!state.toLocation && toLocationRef.current) {
        setTimeout(() => {
          toLocationRef.current?.openDropdown();
        }, 100);
      }
    }, [state.toLocation]);

    const handleDepartureDateChange = React.useCallback(
      (date: Date | undefined) => {
        if (date) {
          const formattedDate = format(date, "yyyy-MM-dd");
          setDepartureDate(formattedDate);

          // Tự động mở return date picker nếu là round trip và chưa có return date
          if (
            state.isRoundTrip &&
            !state.returnDate &&
            returnDatePickerRef.current
          ) {
            // Delay một chút để đảm bảo departure date đã được set và DOM đã update
            setTimeout(() => {
              returnDatePickerRef.current?.openCalendar();
            }, 100);
          }
        } else {
          setDepartureDate("");
        }
      },
      [setDepartureDate, state.isRoundTrip, state.returnDate]
    );

    const handleReturnDateChange = React.useCallback(
      (date: Date | undefined) => {
        if (date) {
          const formattedDate = format(date, "yyyy-MM-dd");
          setReturnDate(formattedDate);
        } else {
          setReturnDate("");
        }
      },
      [setReturnDate]
    );

    // Điều kiện disable nút tìm chuyến xe
    const isSearchDisabled =
      !state.toLocation ||
      !state.departureDate ||
      (state.isRoundTrip && !state.returnDate);

    // Gửi dữ liệu tìm kiếm
    const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      // Lấy id từ places
      const fromPlace = places.find((p: Place) => p.id === 24);
      const toPlace = places.find((p: Place) => p.name === state.toLocation);
      if (!fromPlace || !toPlace || !state.departureDate || !state.numTickets) {
        // Không đủ params, không gọi API
        return;
      }
      onSearch({
        fromPlaceId: fromPlace.id,
        toPlaceId: toPlace.id,
        numTickets: state.numTickets,
        departureDate: state.departureDate,
        returnDate: state.returnDate,
        isRoundTrip: state.isRoundTrip,
        fromPlace: fromPlace,
        toPlace: toPlace,

        // Có thể truyền thêm các filter khác nếu cần
      });
    };

    return (
      <form
        onSubmit={handleSubmit}
        className="flex items-center justify-between gap-8"
      >
        {/* Dòng input chính */}
        <div className="flex w-full items-stretch">
          {/* Điểm đi */}
          <LocationCombobox
            ref={fromLocationRef}
            places={places}
            value={state.fromLocation}
            onValueChange={setFromLocation}
            placeholder={"Bạn muốn đi đến đâu?"}
            label={"Điểm đi"}
            error={touched.fromLocation ? errors.fromLocation : null}
            className="flex-1"
            excludedValue={state.toLocation}
            excludedLabel={"Đã chọn làm điểm đi"}
            onAutoOpen={handleFromLocationAutoOpen}
            disabled
          />
          {/* Nút đảo chiều */}
          <div className="flex mx-2 items-end justify-center pb-2">
            <button
              type="button"
              className="w-8 h-8 flex items-center justify-center"
              onClick={handleSwap}
              disabled
              tabIndex={-1}
            >
              <ArrowIcon />
            </button>
          </div>
          {/* Điểm đến */}
          <LocationCombobox
            ref={toLocationRef}
            places={filteredToPlaces}
            value={state.toLocation}
            onValueChange={setToLocation}
            placeholder={"Chọn nơi muốn đến"}
            label={"Điểm đến"}
            error={touched.toLocation ? errors.toLocation : null}
            className="w-full md:min-w-[120px] mr-8"
            excludedValue={state.fromLocation}
            excludedLabel={"Đã chọn làm điểm đi"}
            onAutoOpen={handleToLocationAutoOpen}
          />
          <div className="flex items-stretch gap-2">
            {/* Ngày đi */}
            <DatePicker
              ref={departureDatePickerRef}
              date={departureDate}
              onDateChange={handleDepartureDateChange}
              placeholder={"Chọn ngày"}
              label={"Ngày đi"}
              className="flex-1 min-w-0"
              error={touched.departureDate ? errors.departureDate : null}
              disabled={isDepartureDateDisabled}
              fromDate={today}
              referenceDate={returnDate ? new Date(returnDate) : undefined}
              referenceDateLabel={state.isRoundTrip ? "Ngày về" : undefined}
              initialActiveTab="departure"
            />

            {/* Ngày về chỉ hiện khi là khứ hồi */}
            {state.isRoundTrip && (
              <DatePicker
                ref={returnDatePickerRef}
                date={returnDate ? new Date(returnDate) : undefined}
                onDateChange={handleReturnDateChange}
                placeholder={"Chọn ngày"}
                label={"Ngày về"}
                className="flex-1 min-w-0"
                error={touched.returnDate ? errors.returnDate : null}
                disabled={isReturnDateDisabled}
                fromDate={departureDate || today}
                referenceDate={departureDate}
                referenceDateLabel={"Ngày về"}
                initialActiveTab="return"
              />
            )}
          </div>
        </div>
        {/* Nút tìm chuyến xe căn giữa, width vừa phải */}
        <div className="flex justify-center ">
          <Button
            type="submit"
            className={`rounded-lg px-8 py-3 h-12 font-extrabold leading-6 text-[18px] shadow-none ${isSearchDisabled ? "bg-gray-900 text-white" : "bg-[#2D5BFF] hover:bg-[#1746E0] text-[#fff]"}`}
            style={{ minWidth: 200 }}
            disabled={isSearchDisabled}
          >
            Tìm chuyến xe
          </Button>
        </div>
      </form>
    );
  }
);

export default TicketSearchForm;
