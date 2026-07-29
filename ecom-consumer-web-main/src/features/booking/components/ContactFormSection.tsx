import { memo } from "react";
import { Label } from "@/shared/components/label";
import { CheckIcon } from "@heroicons/react/24/outline";

interface ContactFormSectionProps {
  customerName: string;
  setCustomerName: (value: string) => void;
  customerPhone: string;
  setCustomerPhone: (value: string) => void;
  customerEmail: string;
  setCustomerEmail: (value: string) => void;
  acceptTerms: boolean;
  setAcceptTerms: (value: boolean) => void;
  isSubmitting: boolean;
  formErrors: { name?: string; phone?: string; email?: string; terms?: string };
}

const ContactFormSection = memo(
  ({
    customerName,
    setCustomerName,
    customerPhone,
    setCustomerPhone,
    customerEmail,
    setCustomerEmail,
    acceptTerms,
    setAcceptTerms,
    isSubmitting,
    formErrors,
  }: ContactFormSectionProps) => {
    return (
      <div className="bg-white border border-[#EDEDED] rounded-xl p-3 lg:p-6">
        <h3 className="text-lg font-bold text-[#181818] mb-4">
          Thông tin liên hệ
        </h3>
        <hr className="border-[#EDEDED] mb-4 lg:mb-6" />

        {/* Mobile Layout - Single Column */}
        <div className="lg:hidden space-y-4 mb-6">
          <div>
            <div
              className={`bg-[#F8F8F8] rounded-lg p-4 flex items-center gap-2 ${formErrors.name ? "border border-red-500" : ""}`}
            >
              <input
                type="text"
                placeholder="Tên người đi *"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="flex-1 bg-transparent text-sm text-[#5C5C5C] placeholder-[#5C5C5C] border-none outline-none"
                required
                disabled={isSubmitting}
              />
              {formErrors.name && (
                <span className="text-red-500 text-xs whitespace-nowrap">
                  {formErrors.name}
                </span>
              )}
            </div>
          </div>
          <div>
            <div
              className={`bg-[#F8F8F8] rounded-lg p-4 flex items-center gap-2 ${formErrors.phone ? "border border-red-500" : ""}`}
            >
              <input
                type="tel"
                placeholder="Số điện thoại "
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                className="flex-1 bg-transparent text-sm text-[#5C5C5C] placeholder-[#5C5C5C] border-none outline-none"
                required
                disabled={isSubmitting}
              />
              {formErrors.phone && (
                <span className="text-red-500 text-xs whitespace-nowrap">
                  {formErrors.phone}
                </span>
              )}
            </div>
          </div>
          <div>
            <div
              className={`bg-[#F8F8F8] rounded-lg p-4 flex items-center gap-2 ${formErrors.email ? "border border-red-500" : ""}`}
            >
              <input
                type="email"
                placeholder="Email nhận thông tin"
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                className="flex-1 bg-transparent text-sm text-[#5C5C5C] placeholder-[#5C5C5C] border-none outline-none"
                disabled={isSubmitting}
              />
              {formErrors.email && (
                <span className="text-red-500 text-xs whitespace-nowrap">
                  {formErrors.email}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Desktop Layout - Three Column Grid */}
        <div className="hidden lg:grid lg:grid-cols-3 lg:gap-4 lg:mb-8">
          <div className="relative">
            <div
              className={`bg-[#F8F8F8] rounded-lg p-4 ${formErrors.name ? "border border-red-500" : ""}`}
            >
              <input
                type="text"
                placeholder="Tên người đi *"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="w-full bg-transparent text-sm text-[#5C5C5C] placeholder-[#5C5C5C] border-none outline-none"
                required
                disabled={isSubmitting}
              />
            </div>
            {formErrors.name && (
              <div className="absolute top-full left-0 right-0 z-10 mt-1">
                <span className="text-red-500 text-xs bg-white px-2 py-1 line-clamp-1">
                  {formErrors.name}
                </span>
              </div>
            )}
          </div>
          <div className="relative">
            <div
              className={`bg-[#F8F8F8] rounded-lg p-4 ${formErrors.phone ? "border border-red-500" : ""}`}
            >
              <input
                type="tel"
                placeholder="Số điện thoại "
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                className="w-full bg-transparent text-sm text-[#5C5C5C] placeholder-[#5C5C5C] border-none outline-none"
                required
                disabled={isSubmitting}
              />
            </div>
            {formErrors.phone && (
              <div className="absolute top-full left-0 right-0 z-10 mt-1">
                <span className="text-red-500 text-xs bg-white px-2 py-1 line-clamp-1">
                  {formErrors.phone}
                </span>
              </div>
            )}
          </div>
          <div className="relative">
            <div
              className={`bg-[#F8F8F8] rounded-lg p-4 ${formErrors.email ? "border border-red-500" : ""}`}
            >
              <input
                type="email"
                placeholder="Email nhận thông tin"
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                className="w-full bg-transparent text-sm text-[#5C5C5C] placeholder-[#5C5C5C] border-none outline-none"
                disabled={isSubmitting}
              />
            </div>
            {formErrors.email && (
              <div className="absolute top-full left-0 right-0 z-10 mt-1">
                <span className="text-red-500 text-xs bg-white px-2 py-1">
                  {formErrors.email}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Terms and Conditions Checkbox */}
        <div className="space-y-2 relative">
          <div className="flex items-start gap-3">
            <div className="flex-shrink-0 mt-0.5">
              <button
                type="button"
                onClick={() => setAcceptTerms(!acceptTerms)}
                disabled={isSubmitting}
                className={`w-4 h-4 rounded border-2 flex items-center justify-center transition-all duration-200 ${
                  acceptTerms
                    ? "bg-[#2D5BFF] border-[#2D5BFF]"
                    : "bg-white border-[#D9D9D9] hover:border-[#2D5BFF]"
                } ${formErrors.terms ? "border-red-500" : ""}`}
              >
                {acceptTerms && <CheckIcon className="w-3 h-3 text-white" />}
              </button>
            </div>
            <Label
              className={`text-sm cursor-pointer ${formErrors.terms ? "text-red-500" : "text-[#181818]"}`}
              onClick={() => setAcceptTerms(!acceptTerms)}
            >
              Chấp nhận điều khoản đặt vé & chính sách bảo mật thông tin.
            </Label>
          </div>
        </div>
      </div>
    );
  }
);

ContactFormSection.displayName = "ContactFormSection";

export default ContactFormSection;
