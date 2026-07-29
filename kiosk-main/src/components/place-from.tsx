import { useState } from "react";
import { LocationIcon, SearchIcon } from "./icons";
import { usePlaces } from "../shared/hooks";
import { useTranslation } from "../hooks/useTranslation";

export default function PlaceFrom({
  searchTerm,
  setSearchTerm,
  onPlaceSelect,
}: {
  searchTerm: string;
  setSearchTerm: (value: string) => void;
  onPlaceSelect?: (place: { id: string; name: string }) => void;
}) {
  const { t } = useTranslation();

  const [selectedDestinationId, setSelectedDestinationId] = useState<
    string | null
  >(null);
  const { data: places = [], isLoading, error } = usePlaces();

  // Use places data instead of hardcoded destinations
  const destinations = places.slice(0, 10).map((place) => {
    return {
      id: place.id,
      name: place.name,
    };
  });

  const filteredDestinations = destinations.filter((dest) =>
    dest.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Destination item component
  const DestinationItem = ({ id, name }: { id: string; name: string }) => {
    const isSelected = selectedDestinationId === id;

    const handleClick = () => {
      setSelectedDestinationId(id);
      onPlaceSelect?.({ id, name });
    };

    return (
      <div
        className={`flex items-center gap-3 w-full px-5 py-4 rounded-xl transition-colors cursor-pointer ${
          isSelected
            ? "bg-[#ECF0FF] border-2 border-[#2D5BFF]"
            : "bg-[#F6F5FA] hover:bg-[#EDEDED]"
        }`}
        onClick={handleClick}
      >
        <LocationIcon />
        <span
          className={`font-extrabold text-xl leading-[1.4] ${
            isSelected ? "text-[#2D5BFF]" : "text-[#7C7B7B]"
          }`}
        >
          {name}
        </span>
      </div>
    );
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="bg-white rounded-[20px] xl:h-[calc(100vh-280px)] flex flex-col">
        <div className="flex-shrink-0 p-6 border-b border-gray-200">
          <div className="w-full flex justify-center">
            <p className="text-[#2D5BFF] font-extrabold text-[32px] leading-[1.25] text-center">
              Chọn điểm đến
            </p>
          </div>
        </div>
        <div className="flex-1 flex items-center justify-center">
          <div className="flex items-center gap-3">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
            <span className="text-[#7C7B7B] font-bold">Đang tải...</span>
          </div>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="bg-white rounded-[20px] xl:h-[calc(100vh-280px)] flex flex-col">
        <div className="flex-shrink-0 p-6 border-b border-gray-200">
          <div className="w-full flex justify-center">
            <p className="text-[#2D5BFF] font-extrabold text-[32px] leading-[1.25] text-center">
              Chọn điểm đến
            </p>
          </div>
        </div>
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <p className="text-red-500 font-bold mb-2">Lỗi tải dữ liệu</p>
            <p className="text-[#7C7B7B] text-sm">{error.message}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-[20px] xl:h-[calc(100vh-280px)] flex flex-col">
      {/* Header - Fixed */}
      <div className="flex-shrink-0 p-6 border-b border-gray-200">
        <div className="w-full flex justify-center">
          <p className="text-[#2D5BFF] font-extrabold text-[32px] leading-[1.25] text-center">
            {t("destination.title")}
          </p>
        </div>
      </div>

      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto p-6">
        <div className="w-full flex flex-col gap-4">
          {/* Search Bar */}
          <div className="w-full border border-[#D7D7D7] rounded-xl px-[13px] py-3 h-[52px] flex items-center">
            <div className="flex items-center gap-3 w-full">
              <div className="flex items-center gap-3">
                <SearchIcon />
              </div>
              <input
                type="text"
                placeholder={t("destination.searchPlaceholder")}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="flex-1 text-[#747474] font-bold text-base leading-[1.25] placeholder-[#747474] bg-transparent outline-none"
              />
            </div>
          </div>

          {/* Destination List */}
          <div className="flex flex-col gap-4 max-xl:max-h-[430px] overflow-y-auto scrollbar-hide">
            {filteredDestinations.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-[#7C7B7B] font-bold">
                  Không tìm thấy điểm đến
                </p>
              </div>
            ) : (
              filteredDestinations.map((destination) => (
                <DestinationItem
                  key={destination.id}
                  id={destination.id}
                  name={destination.name}
                />
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
