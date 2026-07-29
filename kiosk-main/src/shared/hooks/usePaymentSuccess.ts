import { useState, useEffect } from "react";
import { useOrderQRStatus } from "./useOrderQRStatus";

interface UsePaymentSuccessProps {
  orderId: string;
  onSuccess?: () => void;
}

export const usePaymentSuccess = ({
  orderId,
  onSuccess,
}: UsePaymentSuccessProps) => {
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [shouldStopPolling, setShouldStopPolling] = useState(false);

  // Only call useOrderQRStatus if we haven't confirmed the order yet
  const { data: qrStatus } = useOrderQRStatus(orderId, {
    enabled: !shouldStopPolling && !!orderId,
    refetchInterval: shouldStopPolling ? false : 5000,
  });

  // Check if payment is successful
  useEffect(() => {
    if (qrStatus?.orderStatus === "confirmed") {
      setShowSuccessModal(true);
      setShouldStopPolling(true); // Stop polling once confirmed
    }
  }, [qrStatus?.orderStatus]);

  const handleRedirect = () => {
    setShowSuccessModal(false);
    if (onSuccess) {
      onSuccess();
    }
  };

  return {
    showSuccessModal,
    setShowSuccessModal,
    handleRedirect,
    orderStatus: qrStatus?.orderStatus,
    isOrderConfirmed: qrStatus?.orderStatus === "confirmed",
    shouldStopPolling,
  };
};
