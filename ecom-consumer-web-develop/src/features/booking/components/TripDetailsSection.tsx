import { memo, useCallback } from "react";
import { useRouter } from "@tanstack/react-router";
import { useSelectedTripsStore } from "@/stores/selectedTripsStore";
import { useContactFormStore } from "@/stores/contactFormStore";
import { TripCard } from "@/shared/components";

interface TripDetailsSectionProps {
  customerName?: string;
  customerPhone?: string;
  customerEmail?: string;
  acceptTerms?: boolean;
  searchParams?: {
    fromPlaceId?: number;
    toPlaceId?: number;
    fromPlaceName?: string;
    toPlaceName?: string;
    departureDate?: string;
    returnDate?: string;
    numTickets?: number;
    isRoundTrip?: boolean;
  };
}

const TripDetailsSection = memo(
  ({
    customerName = "",
    customerPhone = "",
    customerEmail = "",
    acceptTerms = false,
  }: TripDetailsSectionProps) => {
    const router = useRouter();
    const { outboundTrip, returnTrip, setOutboundTrip, setReturnTrip } =
      useSelectedTripsStore();
    const { setFormData } = useContactFormStore();

    const handleChangeOutboundTrip = useCallback(() => {
      // Debug logging
      console.log("=== DEBUG: Change Outbound Trip ===");
      console.log("Going back to previous page (search)");

      // Lưu thông tin form hiện tại
      setFormData({
        customerName,
        customerPhone,
        customerEmail,
        acceptTerms,
      });

      // Xóa chuyến đi hiện tại
      setOutboundTrip(null);

      // Simply go back to the previous page (search page)
      router.history.back();
    }, [
      setOutboundTrip,
      setFormData,
      customerName,
      customerPhone,
      customerEmail,
      acceptTerms,
      router,
    ]);

    const handleChangeReturnTrip = useCallback(() => {
      // Debug logging
      console.log("=== DEBUG: Change Return Trip ===");
      console.log("Going back to previous page (search)");

      // Lưu thông tin form hiện tại
      setFormData({
        customerName,
        customerPhone,
        customerEmail,
        acceptTerms,
      });

      // Xóa chuyến về hiện tại
      setReturnTrip(null);

      // Simply go back to the previous page (search page)
      router.history.back();
    }, [
      setReturnTrip,
      setFormData,
      customerName,
      customerPhone,
      customerEmail,
      acceptTerms,
      router,
    ]);

    return (
      <div className="bg-white border border-[#EDEDED] rounded-xl p-3 lg:p-6">
        <h3 className="text-lg font-bold text-[#181818] mb-4">
          Chi tiết chuyến đi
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
  }
);

TripDetailsSection.displayName = "TripDetailsSection";

export default TripDetailsSection;
