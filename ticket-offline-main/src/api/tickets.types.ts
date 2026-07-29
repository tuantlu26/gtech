// Ticket type - adjust fields as needed based on real API response
export type Ticket = {
  id: string;
  ticket_number: string;
  customer_name: string;
  customer_phone: string;
  created_at: string;
  arrival_place_name: string;
  departure_date: string;
  license_plate: string;
  price: number;
  status: "active" | "used" | "cancelled";
  [key: string]: any;
};

export type TicketsResponse = Ticket[];
