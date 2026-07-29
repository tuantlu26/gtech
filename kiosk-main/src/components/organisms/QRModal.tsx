import React from "react";
import { useTranslation } from "../../hooks/useTranslation";
import { QRTicket } from "../atoms/QRTicket";

interface QRModalProps {
  isOpen: boolean;
  onClose: () => void;
  tickets: Array<{
    id: string;
    code: string;
  }>;
  currentTicketIndex: number;
  onNavigate: (direction: "prev" | "next") => void;
}

export const QRModal: React.FC<QRModalProps> = ({
  isOpen,
  onClose,
  tickets,
  currentTicketIndex,
  onNavigate,
}) => {
  const { t } = useTranslation();
  if (!isOpen || tickets.length === 0) return null;

  const currentTicket = tickets[currentTicketIndex];

  const handleOverlayClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  const handlePrevious = () => {
    if (currentTicketIndex > 0) {
      onNavigate("prev");
    }
  };

  const handleNext = () => {
    if (currentTicketIndex < tickets.length - 1) {
      onNavigate("next");
    }
  };

  return (
    <div
      className="fixed inset-0 bg-gray-900/20 backdrop-saturate-150 flex items-center justify-center z-50"
      onClick={handleOverlayClick}
    >
      <div className="bg-white rounded-xl p-8 max-w-sm w-full mx-4 relative">
        {/* Header */}
        <div className="text-center mb-6">
          <h2 className="text-xl font-bold text-gray-800">
            {t("qrModal.title")}
          </h2>
        </div>

        {/* Navigation and QR Code Container */}
        <div className="flex items-center justify-center space-x-4 mb-6">
          {/* Left Arrow */}
          <button
            onClick={handlePrevious}
            disabled={currentTicketIndex === 0}
            className={`p-2 rounded-full appearance-none border-0 ${
              currentTicketIndex === 0
                ? "text-gray-300 cursor-not-allowed"
                : "text-gray-600 hover:bg-gray-100"
            }`}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
              <path d="M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z" />
            </svg>
          </button>

          {/* QR Code */}
          <div className="flex-1 flex justify-center">
            <div className="w-48 h-48 bg-gray-100 rounded-lg flex items-center justify-center p-4">
              <QRTicket
                ticketNumber={currentTicket.code}
                size={176} // 48 * 4 - padding
                alt="QR Code"
                className="rounded"
              />
            </div>
          </div>

          {/* Right Arrow */}
          <button
            onClick={handleNext}
            disabled={currentTicketIndex === tickets.length - 1}
            className={`p-2 rounded-full appearance-none border-0 ${
              currentTicketIndex === tickets.length - 1
                ? "text-gray-300 cursor-not-allowed"
                : "text-gray-600 hover:bg-gray-100"
            }`}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
              <path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z" />
            </svg>
          </button>
        </div>

        {/* Ticket Information */}
        <div className="text-center space-y-2">
          <p className="text-lg font-semibold text-gray-800">
            {t("qrModal.ticket")} {currentTicketIndex + 1}:{" "}
            <span className="text-blue-600">{currentTicket.code}</span>
          </p>

          {/* Pagination Dots */}
          <div className="flex justify-center space-x-2">
            {tickets.map((_, index) => (
              <div
                key={index}
                className={`w-2 h-2 rounded-full ${
                  index === currentTicketIndex ? "bg-blue-600" : "bg-gray-300"
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
