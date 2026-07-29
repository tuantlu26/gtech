import React from "react";
import { useTranslation } from "../hooks/useTranslation";
import type { Order } from "../routes/payment";

export const TripInformation: React.FC<{ order: Order }> = ({ order }) => {
  const { t } = useTranslation();

  return (
    <div className="bg-white rounded-xl py-5 space-y-5">
      <h2 className="text-[32px] font-extrabold text-[#2D5BFF] pb-5 text-center border-b border-gray-200">
        {t("tripInfo.title")}
      </h2>

      {/* Customer Information */}
      <div className="py-5 px-10">
        <div className="border border-gray-200 rounded-xl p-4 space-y-3">
          <div className="flex justify-between pb-3 border-b border-gray-200">
            <h3 className="font-bold text-[#FF7F37] text-lg text-left">
              {t("tripCustomerInfo.title")}
            </h3>
          </div>
          <div className="flex justify-between py-3 border-b border-gray-200">
            <span className="text-[#181818] font-bold text-[18px]">
              {t("tripCustomerInfo.name")}
            </span>
            <span className="font-bold text-[#181818] text-[18px]">
              {order.customer_name}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#181818] font-bold text-[18px]">
              {t("tripCustomerInfo.phone")}
            </span>
            <span className="font-bold text-[#181818] text-[18px]">
              {order.customer_phone}
            </span>
          </div>
        </div>
      </div>

      {/* Trip Details */}
      <div className="py-5 px-10">
        <div className="border border-gray-200 rounded-xl p-4 space-y-3">
          <div className="flex justify-between py-3 border-b border-gray-200">
            <span className="text-[#181818] font-bold text-[18px]">
              {t("tripDetails.company")}
            </span>

            <span className="font-bold text-[#181818] text-[18px]">
              {order.tickets[0].external_ticket_data.bus_schedule.bus.bus_type}
            </span>
          </div>
          <div className="flex justify-between py-3 border-b border-gray-200">
            <span className="text-[#181818] font-bold text-[18px]">
              {t("tripDetails.route")}
            </span>
            <span className="font-bold text-[#181818] text-[18px]">
              {order.departure_place.name} - {order.arrival_place.name}
            </span>
          </div>
          <div className="flex justify-between py-3 border-b border-gray-200">
            <span className="text-[#181818] font-bold text-[18px]">
              {t("tripDetails.departureDate")}
            </span>
            <span className="font-bold text-[#181818] text-[18px]">
              {order.tickets[0].departure_date}
            </span>
          </div>
          <div className="flex justify-between py-3 border-b border-gray-200">
            <span className="text-[#181818] font-bold text-[18px]">
              {t("schedule.departureTime")}
            </span>
            <span className="font-bold text-[#181818] text-[18px]">
              {order.tickets[0].departure_time}
            </span>
          </div>
          <div className="flex justify-between py-3 border-b border-gray-200">
            <span className="text-[#181818] font-bold text-[18px]">
              {t("schedule.arrivalTime")}
            </span>
            <span className="font-bold text-[#181818] text-[18px]">
              {order.tickets[0].arrival_time} ({order.tickets[0].departure_date}
              )
            </span>
          </div>
          <div className="flex justify-between py-3 border-b border-gray-200">
            <span className="text-[#181818] font-bold text-[18px]">
              {t("tripDetails.licensePlate")}
            </span>
            <span className="font-bold text-[#181818] text-[18px]">
              {
                order.tickets[0].external_ticket_data.bus_schedule.bus
                  .license_plate
              }
            </span>
          </div>
          <div className="flex justify-between py-3 border-b border-gray-200">
            <span className="text-[#181818] font-bold text-[18px]">
              {t("tripDetails.vehicleType")}
            </span>
            <span className="font-bold text-[#181818] text-[18px]">
              {order.tickets[0].external_ticket_data.bus_schedule.bus.bus_type}
            </span>
          </div>
          <div className="flex justify-between py-3">
            <span className="text-[#181818] font-bold text-[18px]">
              {t("tripDetails.duration")}
            </span>
            <span className="font-bold text-[#181818] text-[18px]">
              {order.tickets[0].external_ticket_data.bus_schedule?.duration}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
