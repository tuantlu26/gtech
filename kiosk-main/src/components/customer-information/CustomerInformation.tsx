import React, { useState, useEffect } from "react";
import { useTranslation } from "../../hooks/useTranslation";
import { isValidPhoneNumber } from "../../shared/lib/phoneUtils";

interface CustomerInformationProps {
  customerName: string;
  setCustomerName: (name: string) => void;
  phoneNumber: string;
  setPhoneNumber: (phone: string) => void;
  email: string;
  setEmail: (email: string) => void;
  agreeToTerms: boolean;
  setAgreeToTerms: (agree: boolean) => void;
  onSubmit: () => void;
}

const CustomerInformation: React.FC<CustomerInformationProps> = ({
  customerName,
  setCustomerName,
  phoneNumber,
  setPhoneNumber,
  email,
  setEmail,
  agreeToTerms,
  setAgreeToTerms,
  onSubmit,
}) => {
  const { t } = useTranslation();
  const [phoneError, setPhoneError] = useState<string>("");
  const [isPhoneValid, setIsPhoneValid] = useState<boolean>(true);

  // Validate phone number when it changes
  useEffect(() => {
    if (phoneNumber.trim()) {
      const isValid = isValidPhoneNumber(phoneNumber);
      setIsPhoneValid(isValid);

      if (!isValid) {
        setPhoneError(
          "Số điện thoại không hợp lệ. Vui lòng nhập số điện thoại Việt Nam hợp lệ (VD: 0901234567 hoặc +84901234567)"
        );
      } else {
        setPhoneError("");
      }
    } else {
      setPhoneError("");
      setIsPhoneValid(true);
    }
  }, [phoneNumber]);

  // Check if form is valid including phone validation
  const isFormValid =
    customerName.trim() &&
    phoneNumber.trim() &&
    isValidPhoneNumber(phoneNumber) &&
    agreeToTerms;

  return (
    <div className="bg-white rounded-3xl h-full space-y-5">
      <p
        className="border-b py-5 border-gray-200"
        style={{ color: "#2D5BFF", fontSize: "32px", fontWeight: "800" }}
      >
        {t("booker_information")}
      </p>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (isFormValid) {
            onSubmit();
          }
        }}
        className="space-y-5 w-full py-5 "
      >
        <div className="space-y-6 px-10">
          {/* Customer Name */}
          <div className="space-y-4 flex items-start flex-col">
            <label className="font-bold text-lg text-gray-900">
              {t("customerInfo.customerName")}{" "}
              <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder={t("customerInfo.customerNamePlaceholder")}
              className="w-full outline-none p-4 rounded-lg border-none bg-[#F8F8F8] transition-all text-black placeholder-gray-500"
            />
          </div>

          {/* Phone Number */}
          <div className="space-y-4 flex items-start flex-col">
            <label className="font-bold text-lg text-gray-900">
              {t("customerInfo.phoneNumber")}{" "}
              <span className="text-red-500">*</span>
            </label>
            <div className="w-full">
              <input
                type="tel"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                placeholder="Nhập số điện thoại của bạn"
                className={`w-full outline-none p-4 rounded-lg border-none bg-[#F8F8F8] transition-all text-black placeholder-gray-500 ${
                  phoneError ? "ring-2 ring-red-500" : ""
                } ${phoneNumber && isPhoneValid ? "ring-2 ring-green-500" : ""}`}
              />
              {phoneError && (
                <p className="text-red-500 text-sm mt-2 leading-relaxed">
                  {phoneError}
                </p>
              )}
              {phoneNumber && isPhoneValid && !phoneError && (
                <p className="text-green-600 text-sm mt-2">
                  ✓ Số điện thoại hợp lệ
                </p>
              )}
            </div>
          </div>

          {/* Email */}
          <div className="space-y-4 flex items-start flex-col">
            <label className="font-bold text-lg text-gray-900">
              {t("customerInfo.email")}
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t("customerInfo.emailPlaceholder")}
              className="w-full outline-none p-4 rounded-lg border-none bg-[#F8F8F8] transition-all text-black placeholder-gray-500"
            />
          </div>

          {/* Terms and Conditions */}
          <div className="flex items-start gap-3">
            <input
              type="checkbox"
              id="terms"
              checked={agreeToTerms}
              onChange={(e) => setAgreeToTerms(e.target.checked)}
              className=" bg-gray-100 border-gray-300 rounded-sm!"
              style={
                {
                  width: "24px",
                  height: "24px",
                  borderRadius: "4px",
                  accentColor: "#2D5BFF",
                  "--focus-ring-color": "#2D5BFF",
                } as React.CSSProperties
              }
            />
            <label htmlFor="terms" className="text-gray-600 text-lg">
              {t("customerInfo.agreeTo")}{" "}
              <span className="cursor-pointer font-bold text-blue-500">
                {t("customerInfo.termsAndConditions")}
              </span>
            </label>
          </div>
        </div>
        {/* Book Now Button */}
        <div className="px-10 py-5">
          <button
            type="submit"
            disabled={!isFormValid}
            className={`font-semibold text-white transition-all w-full py-3 rounded-lg text-[32px] ${
              isFormValid
                ? "cursor-pointer bg-[#2D5BFF] hover:bg-[#1E40CC]"
                : "bg-gray-400 cursor-not-allowed"
            }`}
          >
            {t("book_now")}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CustomerInformation;
