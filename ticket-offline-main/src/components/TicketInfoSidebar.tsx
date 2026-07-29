import React, { useState } from "react";
import { Card } from "./ui/card";
import { Button } from "./ui/button";
import TotalAmountBox from "./TotalAmountBox";
import { useCreateOrder } from "~/shared/hooks/useCreateOrder";
import { useSearchForm } from "~/contexts/SearchFormContext";
import SidebarSection from "./tickets/SidebarSection";
import BookingSuccessModal from "./tickets/BookingSuccessModal";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogFooter,
} from "~/shared/components/dialog";
import { Label } from "./ui/label";
import { Input } from "./ui/input";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEmployeeBankTransfers } from "~/shared/hooks/useEmployee";
import { toast } from "sonner";

interface TicketInfoSidebarProps {
  departure?: any;
  returnTicket?: any;
  total?: number;
  searchParams?: any;
  departureList?: any[];
  returnList?: any[];
  setSelectedTickets?: React.Dispatch<
    React.SetStateAction<{ departure?: any; return?: any }>
  >;
  setSearchParams?: React.Dispatch<React.SetStateAction<any | null>>;
  isRoundTrip?: boolean;
}

export interface TicketInfo {
  tickets: Array<{
    id: number;
    ticket_number: string;
    customer_name: string;
    customer_phone: string;
    departure_date: string;
    departure_time: string;
    bus_schedule: {
      bus: {
        license_plate: string;
        fleet: {
          name: string;
          phone_number?: string;
          website?: string;
        };
      };
      departure_place: {
        name: string;
      };
    };
    dropoff: {
      location_name: string;
      ticket_price: number;
      arrival_place: {
        name: string;
      };
    };
  }>;
}

interface Ticket {
  ticket: {
    id: number;
    bus: {
      license_plate: string;
      fleet: {
        name: string;
      };
    };
    departure_time: string;
    arrival_time: string;
    departure_place: {
      name: string;
    };
    dropoffs: Array<{
      id: number;
      location_name: string;
      ticket_price: number;
      arrival_place: {
        name: string;
      };
    }>;
  };
  quantity: number;
}

const TicketInfoSidebar = React.memo(
  ({
    departure,
    returnTicket,
    total = 0,
    searchParams,
    departureList = [],
    returnList = [],
    setSelectedTickets,
    setSearchParams,
  }: TicketInfoSidebarProps) => {
    const { data: bankAccounts = [] } = useEmployeeBankTransfers();

    const { state } = useSearchForm();
    const [departureQty, setDepartureQty] = useState(1);
    const [returnQty, setReturnQty] = useState(1);
    const [selectedDeparture, setSelectedDeparture] = useState(departure);
    const [selectedReturn, setSelectedReturn] = useState(returnTicket);
    const totalAmount =
      (selectedDeparture
        ? (selectedDeparture?.dropoffs?.[0]?.ticket_price || 0) * departureQty
        : 0) +
      (selectedReturn
        ? (selectedReturn?.dropoffs?.[0]?.ticket_price || 0) * returnQty
        : 0);
    const [showSuccess, setShowSuccess] = useState(false);

    const [showCustomerModal, setShowCustomerModal] = useState(false);
    const createOrder = useCreateOrder();
    const departureDate = searchParams?.departureDate;
    const returnDate = searchParams?.returnDate;
    const [ticketInfo, setTicketInfo] = useState<TicketInfo | undefined>();
    const [payment, setPayment] = useState<"Cash" | "QR_Code">("QR_Code");

    React.useEffect(() => {
      setSelectedDeparture(departure);
    }, [departure]);
    React.useEffect(() => {
      setSelectedReturn(returnTicket);
    }, [returnTicket]);

    const handleOrder = () => {
      setShowCustomerModal(true);
    };

    const handleSetDeparture = (t: any) => {
      setSelectedDeparture(t);
      setDepartureQty(1);
      if (setSelectedTickets)
        setSelectedTickets((prev) => ({ ...prev, departure: t }));
    };
    const handleSetReturn = (t: any) => {
      setSelectedReturn(t);
      setReturnQty(1);
      if (setSelectedTickets)
        setSelectedTickets((prev) => ({ ...prev, return: t }));
    };

    const customerSchema = z.object({
      customerName: z
        .string()
        .transform((val) => val.trim())
        .pipe(
          z
            .string()
            .min(1, "Vui lòng nhập tên khách hàng")
            .max(50, "Tên khách hàng tối đa 50 ký tự")
        ),
      customerPhone: z
        .string()

        .transform((val) => val.trim())
        .pipe(
          z
            .string()
            .max(11, "Số điện thoại phải từ 10-11 số")
            .min(10, "Số điện thoại phải từ 10-11 số")
            .regex(/^\d+$/, "Số điện thoại chỉ gồm số")
        ),
      customerEmail: z
        .string()
        .email("Email không hợp lệ")
        .optional()
        .or(z.literal("")),
    });
    type CustomerForm = z.infer<typeof customerSchema>;
    const {
      register: registerCustomer,
      handleSubmit: handleSubmitCustomer,
      formState: { errors: customerErrors, isSubmitting: isCustomerSubmitting },
      reset: resetCustomerForm,
    } = useForm<CustomerForm>({
      resolver: zodResolver(customerSchema),
      defaultValues: { customerName: "", customerPhone: "", customerEmail: "" },
    });

    const handleSubmit = (data: CustomerForm) => {
      const selectedTickets: Ticket[] = [];
      const orderTickets = [];
      const today = new Date().toISOString().split("T")[0];

      if (selectedDeparture) {
        selectedTickets.push({
          ticket: selectedDeparture,
          quantity: departureQty,
        });
        orderTickets.push({
          bus_schedule_id: selectedDeparture.bus_schedule_id,
          dropoff_id: selectedDeparture?.dropoffs?.[0]?.id,
          departure_date: departureDate || today,
          quantity: departureQty,
        });
      }
      if (selectedReturn) {
        selectedTickets.push({
          ticket: selectedReturn,
          quantity: returnQty,
        });
        orderTickets.push({
          bus_schedule_id: selectedReturn.bus_schedule_id,
          dropoff_id: selectedReturn?.dropoffs?.[0]?.id,
          departure_date: returnDate,
          quantity: returnQty,
        });
      }

      createOrder.mutate(
        {
          customer_name: data.customerName,
          customer_phone: data.customerPhone,
          customer_email: data.customerEmail || undefined,
          tickets: orderTickets,
          payment_method: payment,
          sale_channel: "counter",
        },
        {
          onSuccess: (order) => {
            setShowCustomerModal(false);
            setTicketInfo({
              tickets: order.tickets,
            });
            setShowSuccess(true);
            resetCustomerForm();
            if (setSearchParams) {
              setSearchParams(null);
            }
          },
          onError: () => {
            setShowCustomerModal(false);
            toast.error(
              "Vé của Chuyến đi này hiện tại đã hết. Vui lòng Chọn Chuyến đi khác để tiếp tục",
              {
                duration: 3000, // Hiển thị trong 3 giây
              }
            );
          },
        }
      );
    };

    return (
      <Card className="w-[320px] min-h-[700px] flex flex-col p-4 rounded-xl h-[calc(100vh-102px)]">
        <div className="flex flex-col gap-3">
          <div className="text-base font-bold text-start text-[#181818]">
            Thông tin vé
          </div>
          <SidebarSection
            label="Chiều đi"
            color="#2D5BFF"
            ticket={selectedDeparture}
            qty={departureQty}
            setQty={setDepartureQty}
            ticketList={departureList}
            setTicket={handleSetDeparture}
          />
          {state.isRoundTrip && (
            <SidebarSection
              label="Chiều về"
              color="#FF7F37"
              ticket={selectedReturn}
              qty={returnQty}
              setQty={setReturnQty}
              ticketList={returnList}
              setTicket={handleSetReturn}
            />
          )}
          <TotalAmountBox
            amount={totalAmount}
            bankAccounts={bankAccounts}
            payment={payment}
            setPayment={setPayment}
          />
        </div>
        <div>
          <Button
            className={`w-full h-12 mt-4 font-extrabold leading-6 text-[18px] hover:bg-[#1746E0] rounded-lg py-3 ${totalAmount > 0 ? "bg-[#2D5BFF] text-white" : "bg-[#EFEFEF] text-[#8A8A8A]"}`}
            onClick={() => totalAmount > 0 && handleOrder()}
            disabled={totalAmount === 0 || createOrder.isPending}
          >
            Đặt vé
          </Button>
        </div>

        <Dialog open={showCustomerModal} onOpenChange={setShowCustomerModal}>
          <DialogContent>
            <DialogTitle>Nhập thông tin khách hàng</DialogTitle>
            <form
              className="flex flex-col gap-4 mt-2"
              onSubmit={handleSubmitCustomer(handleSubmit)}
            >
              <div>
                <Label htmlFor="customerName">
                  Tên khách hàng <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="customerName"
                  {...registerCustomer("customerName")}
                  autoFocus
                  autoComplete="name"
                />
                {customerErrors.customerName && (
                  <div className="text-red-500 text-xs mt-1">
                    {customerErrors.customerName.message}
                  </div>
                )}
              </div>
              <div>
                <Label htmlFor="customerPhone">
                  Số điện thoại <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="customerPhone"
                  {...registerCustomer("customerPhone")}
                  autoComplete="tel"
                />
                {customerErrors.customerPhone && (
                  <div className="text-red-500 text-xs mt-1">
                    {customerErrors.customerPhone.message}
                  </div>
                )}
              </div>
              <div>
                <Label htmlFor="customerEmail">Email (nếu có)</Label>
                <Input
                  id="customerEmail"
                  {...registerCustomer("customerEmail")}
                  autoComplete="email"
                />
                {customerErrors.customerEmail && (
                  <div className="text-red-500 text-xs mt-1">
                    {customerErrors.customerEmail.message}
                  </div>
                )}
              </div>
              <DialogFooter>
                <Button
                  type="submit"
                  className="w-full bg-[#2D5BFF] text-white font-extrabold text-lg hover:bg-[#1746E0] rounded-lg py-3 mt-2"
                  disabled={isCustomerSubmitting || createOrder.isPending}
                >
                  Xác nhận đặt vé
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
        <BookingSuccessModal
          open={showSuccess}
          onClose={() => setShowSuccess(false)}
          ticketInfo={ticketInfo}
        />
      </Card>
    );
  }
);

export default TicketInfoSidebar;
