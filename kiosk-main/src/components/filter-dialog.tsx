import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "./ui/dialog";
import { CloseIcon } from "./icons";

interface FilterDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onApply: (filters: FilterState) => void;
}

interface FilterState {
  sortBy: string;
  departureTimes: string; // Changed from string[] to string for radio behavior
  vehicleTypes: string[];
}

export default function FilterDialog({
  isOpen,
  onClose,
  onApply,
}: FilterDialogProps) {
  const [filters, setFilters] = useState<FilterState>({
    sortBy: "default",
    departureTimes: "", // Changed from [] to "" for radio behavior
    vehicleTypes: [],
  });

  const handleSortChange = (value: string) => {
    setFilters((prev) => ({ ...prev, sortBy: value }));
  };

  const handleDepartureTimeChange = (timeRange: string) => {
    setFilters((prev) => ({
      ...prev,
      departureTimes: prev.departureTimes === timeRange ? "" : timeRange,
    }));
  };

  const handleVehicleTypeChange = (vehicleType: string) => {
    setFilters((prev) => ({
      ...prev,
      vehicleTypes: prev.vehicleTypes.includes(vehicleType)
        ? prev.vehicleTypes.filter((v) => v !== vehicleType)
        : [...prev.vehicleTypes, vehicleType],
    }));
  };

  const handleApply = () => {
    onApply(filters);
    onClose();
  };

  const handleSkip = () => {
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-white rounded-xl p-10 min-w-[850px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-[#2D5BFF] font-extrabold text-[32px] flex items-center justify-between">
            Bộ lọc tìm kiếm
            <button type="button" className="cursor-pointer" onClick={onClose}>
              <CloseIcon />
            </button>
          </DialogTitle>
        </DialogHeader>

        {/* Sort Section */}
        <div className="space-y-2">
          <h3 className="text-[#5C5C5C] font-bold text-lg">Sắp xếp</h3>
          <div>
            {[
              { value: "default", label: "Mặc định" },
              { value: "earliest", label: "Giờ đi sớm nhất" },
              { value: "latest", label: "Giờ đi muộn nhất" },
              { value: "price-asc", label: "Giá tăng dần" },
              { value: "price-desc", label: "Giá giảm dần" },
            ].map((option) => (
              <label
                key={option.value}
                className="flex items-center cursor-pointer py-3.5 px-4"
              >
                <input
                  type="radio"
                  name="sort"
                  value={option.value}
                  checked={filters.sortBy === option.value}
                  onChange={(e) => handleSortChange(e.target.value)}
                  className="sr-only"
                />
                <div
                  className={`w-5 h-5 rounded-full border-2 mr-3 flex items-center justify-center ${filters.sortBy === option.value
                    ? "border-[#2D5BFF] bg-[#2D5BFF]"
                    : "border-[#D7D7D7]"
                    }`}
                >
                  {filters.sortBy === option.value && (
                    <div className="w-2 h-2 bg-white rounded-full"></div>
                  )}
                </div>
                <span
                  className={`text-lg ${
                    filters.sortBy === option.value
                      ? "text-[#2D5BFF] font-bold"
                      : "text-[#5C5C5C]"
                  }`}
                >
                  {option.label}
                </span>
              </label>
            ))}
          </div>
        </div>

        {/* Divider */}
        <div className="h-px bg-[#EDEDED]"></div>

        {/* Departure Time Section */}
        <div className="space-y-2">
          <h3 className="text-[#5C5C5C] font-bold text-lg">Giờ đi</h3>
          <div>
            {[
              { value: "00:00 - 06:00", label: "Sáng sớm 00:00 - 06:00" },
              { value: "06:00 - 12:00", label: "Buổi sáng 06:00 - 12:00" },
              { value: "12:00 - 18:00", label: "Buổi chiều 12:00 - 18:00" },
              { value: "18:00 - 24:00", label: "Buổi tối 18:00 - 24:00" },
            ].map((option) => (
              <label
                key={option.value}
                className="flex items-center cursor-pointer py-3.5 px-4"
              >
                <input
                  type="radio"
                  name="departureTime"
                  value={option.value}
                  checked={filters.departureTimes === option.value}
                  onChange={(e) => handleDepartureTimeChange(e.target.value)}
                  className="sr-only"
                />
                <div
                  className={`w-5 h-5 rounded-full border-2 mr-3 flex items-center justify-center ${filters.departureTimes === option.value
                    ? "border-[#2D5BFF] bg-[#2D5BFF]"
                    : "border-[#D7D7D7]"
                    }`}
                >
                  {filters.departureTimes === option.value && (
                    <div className="w-2 h-2 bg-white rounded-full"></div>
                  )}
                </div>
                <span
                  className={`text-lg ${
                    filters.departureTimes === option.value
                      ? "text-[#2D5BFF] font-bold"
                      : "text-[#5C5C5C]"
                  }`}
                >
                  {option.label}
                </span>
              </label>
            ))}
          </div>
        </div>

        {/* Divider */}
        <div className="h-px bg-[#EDEDED]"></div>

        {/* Vehicle Type Section */}
        <div className="space-y-2">
          <h3 className="text-[#5C5C5C] font-bold text-lg">Loại xe</h3>
          <div className="flex flex-wrap gap-4">
            {[
              { value: "seat", label: "Ghế" },
              { value: "bed", label: "Giường" },
              { value: "limousine", label: "Limousine" },
            ].map((option) => (
              <button
                key={option.value}
                onClick={() => handleVehicleTypeChange(option.value)}
                className={`px-4 py-2 rounded-lg border-2 text-sm font-medium transition-colors appearance-none ${filters.vehicleTypes.includes(option.value)
                  ? "border-[#2D5BFF] bg-[#2D5BFF] text-white"
                  : "border-[#D7D7D7] text-[#5C5C5C] hover:border-[#2D5BFF]"
                  }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4">
          <button
            onClick={handleSkip}
            className="flex-1 py-3 px-4 bg-[#ECF0FF] text-[#2D5BFF] font-medium rounded-lg hover:bg-[#D7E3FF] transition-colors appearance-none border-0"
          >
            Bỏ qua
          </button>
          <button
            onClick={handleApply}
            className="flex-1 py-3 px-4 bg-[#2D5BFF] text-white font-medium rounded-lg hover:bg-[#1E4BD8] transition-colors appearance-none border-0"
          >
            Áp dụng
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
