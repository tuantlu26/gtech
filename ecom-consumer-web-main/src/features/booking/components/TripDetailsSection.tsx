import { memo, useCallback } from "react";
import { useSelectedTripsStore } from "@/stores/selectedTripsStore";
import { TripCard } from "@/shared/components";

const TripDetailsSection = memo(() => {
  const { outboundTrip, returnTrip } = useSelectedTripsStore();

  const handleChangeOutboundTrip = useCallback(() => {
    // TODO: Implement navigation back to search results for outbound trip
  }, []);

  const handleChangeReturnTrip = useCallback(() => {
    // TODO: Implement navigation back to search results for return trip
  }, []);

  return (
    <div className="bg-white border border-[#EDEDED] rounded-xl p-3 lg:p-6">
      <h3 className="text-lg font-bold text-[#181818] mb-4">
        Chi tiết chuyến đi/về
      </h3>

      <div className="space-y-4">
        {/* Chiều đi */}
        {outboundTrip && (
          <TripCard
            trip={outboundTrip}
            tripType="outbound"
            onChangeTrip={handleChangeOutboundTrip}
            showChangeButton={true}
          />
        )}

        {/* Chiều về */}
        {returnTrip && (
          <TripCard
            trip={returnTrip}
            tripType="return"
            onChangeTrip={handleChangeReturnTrip}
            showChangeButton={true}
          />
        )}
      </div>
    </div>
  );
});

TripDetailsSection.displayName = "TripDetailsSection";

export default TripDetailsSection;
