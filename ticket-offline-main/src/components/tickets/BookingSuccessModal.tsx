import React, { useState, useRef } from "react";
import { SuccessIcon, PrintIcon } from "../icons";
import { Eye } from "lucide-react";
import { TicketInfo } from "../TicketInfoSidebar";
import TicketPreview from "./TicketPreview";

interface BookingSuccessModalProps {
  open: boolean;
  onClose: () => void;
  ticketInfo?: TicketInfo;
}

const BookingSuccessModal: React.FC<BookingSuccessModalProps> = ({
  open,
  onClose,
  ticketInfo,
}) => {
  const [showPreview, setShowPreview] = useState(false);
  const printRef = useRef<HTMLDivElement>(null);

  if (!open) return null;

  const employeeName = localStorage.getItem("employee_name");

  const handlePrint = () => {
    const node = printRef.current;
    if (node) {
      const iframe = document.createElement("iframe");
      iframe.style.display = "none";
      document.body.appendChild(iframe);

      const printDocument = iframe.contentWindow?.document;
      if (printDocument) {
        document.head.querySelectorAll("link, style").forEach((htmlElement) => {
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

  const handleClose = () => {
    setShowPreview(false);
    onClose();
  };

  return (
    <>
      <div className="hidden">
        <div ref={printRef} className="max-h-[80vh] p-3 overflow-y-auto">
          {ticketInfo &&
            ticketInfo.tickets.map((ticket) => (
              <TicketPreview
                key={ticket.id}
                ticket={ticket}
                employeeName={employeeName}
              />
            ))}
        </div>
      </div>

      <div className="fixed inset-0 min-w-[480px] z-50 flex items-center justify-center bg-black/30">
        <div
          className="bg-white rounded-2xl shadow-xl p-10 min-w-[480px] max-w-[90vw] relative flex flex-col items-center"
          style={{
            boxShadow: "0px 0px 20px 0px rgba(132,132,132,0.2)",
            borderRadius: 16,
          }}
        >
          <button
            className="absolute right-6 top-6 text-2xl text-[#7C7B7B] hover:text-black p-1"
            onClick={handleClose}
            aria-label="Đóng"
          >
            <svg width="24" height="24" fill="none" viewBox="0 0 24 24">
              <path
                d="M18 6L6 18"
                stroke="#7C7B7B"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <path
                d="M6 6L18 18"
                stroke="#7C7B7B"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </button>

          {showPreview ? (
            <div className="w-full flex my-10 flex-col items-center">
              <div className="max-h-[80vh] p-3 overflow-y-auto">
                {ticketInfo &&
                  ticketInfo.tickets.map((ticket) => (
                    <TicketPreview
                      key={ticket.id}
                      ticket={ticket}
                      employeeName={employeeName}
                    />
                  ))}
              </div>

              <div className="flex justify-between mt-4 w-full">
                <button
                  onClick={() => setShowPreview(false)}
                  className="px-6 py-2 text-[#2D5BFF] hover:text-[#1746E0] font-medium"
                >
                  Quay lại
                </button>
                <button
                  className="px-6 py-2 bg-[#2D5BFF] text-white rounded-lg hover:bg-[#1746E0] flex items-center gap-2"
                  onClick={handlePrint}
                >
                  <PrintIcon />
                  In vé
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="w-[100px] h-[100px] mt-6 rounded-full bg-white flex items-center justify-center mb-3">
                <SuccessIcon />
              </div>
              <div className="text-[24px] font-extrabold font-mulish text-[#181818] mb-6 text-center leading-tight">
                Hoàn tất đặt vé
              </div>

              <button
                className="w-full h-12 bg-white text-[#2D5BFF] font-bold text-[18px] rounded-lg flex items-center justify-center gap-2 hover:bg-[#F0F4FF] transition-all border border-[#2D5BFF] mb-3"
                onClick={() => setShowPreview(true)}
                style={{ borderRadius: 8 }}
              >
                <Eye className="w-6 h-6" />
                Xem trước vé
              </button>

              <button
                className="w-full h-12 bg-[#2D5BFF] text-white font-extrabold text-[18px] rounded-lg flex items-center justify-center gap-2 hover:bg-[#1746E0] transition-all"
                onClick={handlePrint}
                style={{ borderRadius: 8 }}
              >
                <PrintIcon />
                In vé
              </button>
            </>
          )}
        </div>
      </div>
    </>
  );
};

export default BookingSuccessModal;
