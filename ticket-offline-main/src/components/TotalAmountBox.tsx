import React, { useEffect, useState } from "react";
import { Button } from "./ui/button";
import { CloseIcon, QRIcon } from "./icons";
import { RadioBlueIcon, RadioWhiteIcon } from "./icons";
import * as RadixSelect from "@radix-ui/react-select";
import { ChevronDownIcon } from "lucide-react";
import { formatPrice } from "~/lib/utils";

// Hàm lấy danh sách banks từ VietQR API
const getVietQRBanks = async () => {
  try {
    const response = await fetch("https://api.vietqr.io/v2/banks", {
      method: "GET",
      headers: {
        "x-client-id":
          import.meta.env.VITE_VIETQR_CLIENT_ID ||
          "5a4bd06c-bef7-44cf-847c-8cbdc181d9b4",
        "x-api-key":
          import.meta.env.VITE_VIETQR_API_KEY ||
          "40d20767-8933-4861-9a77-92c5cf843da5",
      },
    });

    if (!response.ok) {
      throw new Error("Failed to fetch banks");
    }

    const data = await response.json();
    return data.data; // Danh sách banks
  } catch (error) {
    console.error("Error fetching VietQR banks:", error);
    return [];
  }
};

// Hàm tạo mã QR từ VietQR API
const generateVietQR = async (accountInfo: any) => {
  try {
    const response = await fetch("https://api.vietqr.io/v2/generate", {
      method: "POST",
      headers: {
        "x-client-id":
          import.meta.env.VITE_VIETQR_CLIENT_ID ||
          "5a4bd06c-bef7-44cf-847c-8cbdc181d9b4",
        "x-api-key":
          import.meta.env.VITE_VIETQR_API_KEY ||
          "40d20767-8933-4861-9a77-92c5cf843da5",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        accountNo: accountInfo.accountNumber,
        accountName: accountInfo.accountName,
        acqId: accountInfo.bankCode || "970415", // Sử dụng bankCode từ accountInfo
        addInfo: accountInfo.addInfo || "Thanh toan ve xe",
        amount: accountInfo.amount || "0",
        template: "qr_only",
      }),
    });

    if (!response.ok) {
      throw new Error("Failed to generate QR code");
    }

    const data = await response.json();
    return data.data.qrDataURL; // URL của QR code
  } catch (error) {
    console.error("Error generating VietQR:", error);
    return null;
  }
};

interface TotalAmountBoxProps {
  amount: number;
  className?: string;
  bankAccounts?: any[];
  payment: "Cash" | "QR_Code";
  setPayment: (payment: "Cash" | "QR_Code") => void;
}

// Popup QR modal giống Figma
function QRModal({
  open,
  onClose,
  accountInfo,
}: {
  open: boolean;
  onClose: () => void;
  accountInfo: any;
}) {
  const [qrCode, setQrCode] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Generate QR code khi modal mở
  useEffect(() => {
    if (open && accountInfo) {
      setIsLoading(true);
      generateVietQR(accountInfo).then((qrDataURL) => {
        setQrCode(qrDataURL);
        setIsLoading(false);
      });
    }
  }, [open, accountInfo]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30">
      <div className="bg-white rounded-2xl min-w-[480px] p-10 relative flex flex-col items-center">
        <button
          className="absolute right-10 top-10 text-2xl text-[#8A8A8A] hover:text-black"
          onClick={onClose}
          aria-label="Đóng"
        >
          <CloseIcon />
        </button>
        <div className="text-lg font-bold mb-4 w-full leading-6 text-[#181818] text-left">
          Mã VietQR thanh toán
        </div>
        <div className="border-8 border-[#2D5BFF] min-w-[300px] rounded-[20px] p-3 flex flex-col items-center">
          <div className="text-center text-[#2D5BFF] text-sm font-bold leading-tight mb-1">
            {accountInfo.accountNumber}
          </div>
          <div className="text-center text-[#181818] text-sm mb-2">
            {accountInfo.accountName} <span className="mx-1">|</span>{" "}
            <span className="text-[#2D5BFF]">{accountInfo.bank} </span>
          </div>
          {isLoading ? (
            <div className="w-48 h-48 flex items-center justify-center">
              <div className="text-gray-500">Đang tạo mã QR...</div>
            </div>
          ) : qrCode ? (
            <img
              src={qrCode}
              alt="VietQR Code"
              className="w-48 h-48 object-contain bg-white rounded"
            />
          ) : (
            <div className="w-48 h-48 flex items-center justify-center">
              <div className="text-red-500">Lỗi tạo mã QR</div>
            </div>
          )}
        </div>
      </div>
      {/* Overlay click để đóng */}
      <div className="fixed inset-0 z-40" onClick={onClose}></div>
    </div>
  );
}

const TotalAmountBox: React.FC<TotalAmountBoxProps> = ({
  amount,
  className,
  bankAccounts,
  payment,
  setPayment,
}) => {
  const [banks, setBanks] = useState<any[]>([]);
  const [account, setAccount] = useState("");
  const [accountInfo, setAccountInfo] = useState<any>({});
  const [showQR, setShowQR] = useState(false);

  // Map data API sang dạng giống ACCOUNTS cũ và thêm acqId
  const accounts = bankAccounts?.map((acc: any, idx: number) => {
    // Tìm bank tương ứng dựa trên shortName = bank_name
    const matchedBank = banks.find((bank) => bank.shortName === acc.bank_name);

    return {
      id: acc.id || idx,
      name: `${acc.bank_name} - ${acc.account_name} - ${acc.account_number}`,
      accountNumber: acc.account_number,
      accountName: acc.account_name,
      bank: acc.bank_name,
      bankCode: matchedBank?.bin || "970415", // Sử dụng acqId từ VietQR hoặc mặc định BIDV
      amount: String(amount) || "0",
      qr: acc.qr || null, // Nếu API có trường qr thì dùng, không thì null
    };
  });

  // Khởi tạo account ban đầu khi có accounts
  useEffect(() => {
    if (accounts?.length && accounts.length > 0 && !account) {
      setAccount(accounts[0]?.id || "");
    }
  }, [accounts]); // Bỏ account khỏi dependency để tránh infinite loop

  // Update accountInfo khi account thay đổi
  useEffect(() => {
    if (accounts?.length && account) {
      const selectedAccount = accounts.find((acc) => acc.id === account);
      setAccountInfo(selectedAccount || {});
    }
  }, [account, amount]);

  // Lấy danh sách banks từ VietQR API
  useEffect(() => {
    getVietQRBanks().then((banksData) => {
      setBanks(banksData);
    });
  }, []);

  return (
    <div
      className={`bg-white border hover:border-[#2D5BFF] rounded-xl p-3 ${className || ""}`}
    >
      <div className="flex justify-between gap-2 mb-3">
        <p className="text-sm font-bold text-[#5C5C5C]">Tổng tiền</p>
        <p className="text-base font-bold text-[#FF7F37] leading-none">
          {formatPrice(amount)}
        </p>
      </div>

      <div className="flex gap-4 justify-between items-center mb-3">
        <button
          type="button"
          className="flex items-center gap-2 cursor-pointer group"
          onClick={() => setPayment("Cash")}
        >
          <span className="w-6 h-6 flex items-center justify-center">
            {payment === "Cash" ? <RadioBlueIcon /> : <RadioWhiteIcon />}
          </span>
          <span className={`text-sm font-normal text-[#181818]}`}>
            Tiền mặt
          </span>
        </button>
        <button
          type="button"
          className="flex items-center gap-2 cursor-pointer group"
          onClick={() => setPayment("QR_Code")}
        >
          <span className="w-6 h-6 flex items-center justify-center">
            {payment === "QR_Code" ? <RadioBlueIcon /> : <RadioWhiteIcon />}
          </span>
          <span className={`text-sm font-normal text-[#181818]"}`}>
            Chuyển khoản
          </span>
        </button>
      </div>
      <RadixSelect.Root value={account} onValueChange={setAccount}>
        <RadixSelect.Trigger className="w-full flex items-center truncate justify-between px-4 py-3 rounded-lg mb-3 bg-[#F8F8F8] text-sm font-normal text-[#181818] focus:ring-2 focus:ring-[#2D5BFF]">
          <p className="truncate w-60">
            <RadixSelect.Value />
          </p>
          <RadixSelect.Icon>
            <ChevronDownIcon color="#2D5BFF" />
          </RadixSelect.Icon>
        </RadixSelect.Trigger>
        <RadixSelect.Portal>
          <RadixSelect.Content className="bg-white rounded-lg border mt-1 z-50">
            <RadixSelect.Viewport>
              {accounts?.map((acc) => (
                <RadixSelect.Item
                  key={acc.id}
                  value={acc.id}
                  className="px-4 py-2 w-[260px] text-sm text-[#181818] cursor-pointer hover:bg-[#F0F4FF] truncate"
                >
                  <RadixSelect.ItemText>{acc.name}</RadixSelect.ItemText>
                </RadixSelect.Item>
              ))}
            </RadixSelect.Viewport>
          </RadixSelect.Content>
        </RadixSelect.Portal>
      </RadixSelect.Root>
      <Button
        variant="secondary"
        className={`w-fit mb-2 font-bold flex items-center justify-center gap-2 ${amount > 0 ? "bg-[#ECF0FF]" : "bg-[#ECF0FF] text-[#8A8A8A] border-none"}`}
        onClick={() => amount > 0 && accountInfo && setShowQR(true)}
        disabled={amount === 0 || !accountInfo}
      >
        <QRIcon />
        <span className="text-[#2D5BFF] text-sm font-extrabold">
          Hiện mã QR
        </span>
      </Button>
      <QRModal
        open={showQR}
        onClose={() => setShowQR(false)}
        accountInfo={accountInfo || {}}
      />
    </div>
  );
};

export default TotalAmountBox;
