import { useState, useMemo, useEffect, useRef } from "react";
import { useTranslation } from "../hooks/useTranslation";

// Calendar data interface
interface CalendarDate {
  id: string;
  dayOfWeek: string;
  date: string;
  month: string;
  day: string; // Format: "2024-12-05"
  isSelected: boolean;
  isSunday: boolean;
}

interface CalendarScheduleProps {
  onDateSelect?: (date: string) => void;
}

export default function CalendarSchedule({
  onDateSelect,
}: CalendarScheduleProps) {
  const { t } = useTranslation();
  const [selectedDate, setSelectedDate] = useState("");
  const [isInitialized, setIsInitialized] = useState(false);
  const [indicatorStyle, setIndicatorStyle] = useState({ left: 0, width: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  // Generate calendar data for 2 weeks starting from today
  const calendarDates: CalendarDate[] = useMemo(() => {
    const dates: CalendarDate[] = [];
    const today = new Date();

    // Vietnamese day names
    const dayNames = [
      "CN",
      "Thứ 2",
      "Thứ 3",
      "Thứ 4",
      "Thứ 5",
      "Thứ 6",
      "Thứ 7",
    ];
    const monthNames = [
      "Tháng 1",
      "Tháng 2",
      "Tháng 3",
      "Tháng 4",
      "Tháng 5",
      "Tháng 6",
      "Tháng 7",
      "Tháng 8",
      "Tháng 9",
      "Tháng 10",
      "Tháng 11",
      "Tháng 12",
    ];

    for (let i = 0; i < 14; i++) {
      const currentDate = new Date(today);
      currentDate.setDate(today.getDate() + i);

      const dayOfWeek = dayNames[currentDate.getDay()];
      const date = currentDate.getDate().toString().padStart(2, "0");
      const month = monthNames[currentDate.getMonth()];
      const isSunday = currentDate.getDay() === 0;
      const isToday = i === 0; // First date is today

      // Format day as "YYYY-MM-DD"
      const day = currentDate.toISOString().split("T")[0];

      dates.push({
        id: (i + 1).toString(),
        dayOfWeek,
        date,
        month,
        day,
        isSelected: isToday,
        isSunday,
      });
    }

    return dates;
  }, []);

  // Function to update indicator position
  const updateIndicatorPosition = (dateId: string) => {
    if (!containerRef.current) return;

    const selectedElement = containerRef.current.querySelector(
      `[data-date-id="${dateId}"]`
    ) as HTMLElement;
    if (!selectedElement) return;

    const containerRect = containerRef.current.getBoundingClientRect();
    const elementRect = selectedElement.getBoundingClientRect();

    const left = elementRect.left - containerRect.left;
    const width = elementRect.width;

    setIndicatorStyle({ left, width });
  };

  // Set the first date (today) as selected by default
  useEffect(() => {
    if (calendarDates.length > 0) {
      setSelectedDate(calendarDates[0].id);
      // Add slight delay for entrance animation
      setTimeout(() => {
        setIsInitialized(true);
        updateIndicatorPosition(calendarDates[0].id);
      }, 200);
    }
  }, [calendarDates]);

  // Update indicator when window resizes
  useEffect(() => {
    const handleResize = () => {
      if (selectedDate) {
        updateIndicatorPosition(selectedDate);
      }
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [selectedDate]);

  const handleDateSelect = (dateId: string) => {
    setSelectedDate(dateId);
    updateIndicatorPosition(dateId);

    // Find the selected date object to get the day value
    const selectedDateObj = calendarDates.find((date) => date.id === dateId);
    // Call the parent callback if provided, passing the day value
    onDateSelect?.(selectedDateObj?.day || "");
  };

  return (
    <div className="bg-white rounded-xl p-3">
      <div
        ref={containerRef}
        className="flex gap-4 overflow-x-auto scrollbar-hide relative"
      >
        {/* Sliding background indicator */}
        <div
          className="absolute top-0 bottom-0 bg-gradient-to-b from-[#3766F0] to-[#3B85E9] rounded-xl transition-all duration-500 ease-out shadow-lg z-0"
          style={{
            left: `${indicatorStyle.left}px`,
            width: `${indicatorStyle.width}px`,
            transform: isInitialized ? "translateY(0)" : "translateY(100%)",
            opacity: isInitialized ? 1 : 0,
          }}
        />

        {calendarDates.map((date, index) => (
          <div
            key={date.id}
            data-date-id={date.id}
            onClick={() => handleDateSelect(date.id)}
            className={`
              flex flex-col items-center justify-center gap-1 px-5 py-3.5 rounded-xl cursor-pointer min-w-[105px] relative z-10
              transform transition-all duration-300 ease-out
              ${isInitialized ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"}
              hover:scale-100 hover:-translate-y-0.5 hover:shadow-md
              active:scale-95 active:transition-transform active:duration-75
            `}
            style={{
              transitionDelay: isInitialized ? "0ms" : `${index * 50}ms`,
            }}
          >
            {/* Day of week */}
            <span
              className={`
                text-center font-medium text-xl leading-[1.19]
                transition-colors duration-500
                ${
                  selectedDate === date.id
                    ? "text-white"
                    : date.isSunday
                      ? "text-[#FF7F37]"
                      : "text-[#5C5C5C]"
                }
              `}
            >
              {t(date.dayOfWeek)}
            </span>

            {/* Date and month container */}
            <div className="flex flex-col items-center">
              {/* Date number */}
              <span
                className={`
                  text-center font-extrabold text-xl leading-[1.19]
                  transition-colors duration-500
                  ${selectedDate === date.id ? "text-white" : "text-[#5C5C5C]"}
                `}
              >
                {date.date}
              </span>

              {/* Month */}
              <span
                className={`
                  text-center font-medium text-base leading-[1.19]
                  transition-colors duration-500
                  ${selectedDate === date.id ? "text-white" : "text-[#5C5C5C]"}
                `}
              >
                {t(date.month)}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
