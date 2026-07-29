import { memo, useEffect, useRef } from "react";
import { Label } from "@/shared/components/label";
import { CheckIcon } from "@heroicons/react/24/outline";
import { useNavigate, useRouter } from "@tanstack/react-router";
import { useAuthState } from "@/shared/hooks/useAuth";
import { useContactFormStore } from "@/stores/contactFormStore";

// Simple function to format phone number from +84xxxxxxxxx to 0xxxxxxxxx
const formatPhoneToLocal = (phoneNumber: string): string => {
  if (!phoneNumber) return "";

  // Remove all spaces and special characters
  const cleanPhone = phoneNumber.replace(/[\s\-\(\)]/g, "");

  // Convert +84xxxxxxxxx to 0xxxxxxxxx
  if (cleanPhone.startsWith("+84")) {
    return "0" + cleanPhone.substring(3);
  }

  // Convert 84xxxxxxxxx to 0xxxxxxxxx
  if (cleanPhone.startsWith("84") && cleanPhone.length === 11) {
    return "0" + cleanPhone.substring(2);
  }

  // If already starts with 0, return as is
  if (cleanPhone.startsWith("0")) {
    return cleanPhone;
  }

  // If 9 digits, add 0 prefix
  if (cleanPhone.length === 9 && /^[0-9]+$/.test(cleanPhone)) {
    return "0" + cleanPhone;
  }

  return phoneNumber;
};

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

const RequiredLabel: React.FC<{ text: string; isRequired?: boolean }> = ({
  text,
  isRequired = true,
}) => (
  <div>
    <label className="block font-bold text-[#5C5C5C] text-[12px] leading-4 mb-1 font-mulish">
      {text} {isRequired && <span className="text-red-500">*</span>}
    </label>
  </div>
);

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
    const navigate = useNavigate();
    const router = useRouter();
    const { isAuthenticated, profile } = useAuthState();
    const { clearFormData } = useContactFormStore();

    // Track previous authentication state to prevent infinite loops
    const prevIsAuthenticatedRef = useRef<boolean | null>(null);

    // Auto-fill form with user profile data when available
    useEffect(() => {
      if (isAuthenticated && profile) {
        // Only fill if fields are empty to avoid overwriting user input
        if (!customerName && profile.full_name) {
          setCustomerName(profile.full_name);
        }

        if (profile.phone_number) {
          // Format phone number from +84xxxxxxxxx to 0xxxxxxxxx
          const formattedPhone = formatPhoneToLocal(profile.phone_number);

          // Only set if current phone is empty or if it's the same as the unformatted version
          if (!customerPhone || customerPhone === profile.phone_number) {
            setCustomerPhone(formattedPhone);
          }
        }

        if (!customerEmail && profile.email) {
          setCustomerEmail(profile.email);
        }
      }
    }, [isAuthenticated, profile]); // Remove form state from dependencies

    // Clear form when user logs out
    useEffect(() => {
      // Only clear when user actually logs out (transition from true to false)
      if (prevIsAuthenticatedRef.current === true && !isAuthenticated) {
        // Clear localStorage data
        clearFormData();

        // Clear current form state
        setCustomerName("");
        setCustomerPhone("");
        setCustomerEmail("");
        setAcceptTerms(false);
      }

      // Update the ref with current state
      prevIsAuthenticatedRef.current = isAuthenticated;
    }, [isAuthenticated]); // Only depend on authentication state

    useEffect(() => {
      const handleBeforeUnload = () => {
        sessionStorage.setItem("isRefreshing", "true");
      };

      if (sessionStorage.getItem("isRefreshing") === "true") {
        sessionStorage.removeItem("isRefreshing");
        router.history.back();
      }

      window.addEventListener("beforeunload", handleBeforeUnload);
      return () => {
        window.removeEventListener("beforeunload", handleBeforeUnload);
      };
    }, [navigate, router]);

    return (
      <div className="bg-white border border-[#EDEDED] rounded-xl p-3 lg:p-6">
        <h3 className="text-lg font-bold text-[#181818] mb-4">
          Thông tin liên hệ
        </h3>
        <hr className="border-[#EDEDED] mb-4 lg:mb-6" />

        {/* Mobile Layout - Single Column */}
        <div className="lg:hidden space-y-4">
          <div className="relative mb-6">
            <div
              className={`bg-[#F8F8F8] rounded-lg px-4 py-1.5 w-full transition-all hover:bg-[#f0f0f0] focus-within:bg-[#f0f0f0] focus-within:ring-2 focus-within:ring-[#2d5bff] focus-within:ring-opacity-50 ${formErrors.name ? "ring-2 ring-red-500 ring-opacity-50" : ""}`}
            >
              <RequiredLabel text="Tên người đi" />
              <div className="flex items-center relative">
                <input
                  type="text"
                  placeholder="Nhập tên người đi"
                  value={customerName}
                  onChange={(e) => {
                    const value = e.target.value;
                    if (value.length <= 30) {
                      setCustomerName(value);
                    }
                  }}
                  maxLength={30}
                  className="w-full bg-transparent outline-none text-[#181818] text-[14px] leading-[18px] font-mulish placeholder:text-[#BDBDBD] pr-8"
                  required
                  disabled={isSubmitting}
                />
              </div>
            </div>

            {formErrors.name && (
              <div className="absolute top-full mt-1 left-0 right-0 z-10">
                <span className="text-red-500 text-xs bg-white px-2 line-clamp-2">
                  {formErrors.name}
                </span>
              </div>
            )}
          </div>
          <div className="relative mb-6">
            <div
              className={`bg-[#F8F8F8] rounded-lg px-4 py-1.5 w-full transition-all hover:bg-[#f0f0f0] focus-within:bg-[#f0f0f0] focus-within:ring-2 focus-within:ring-[#2d5bff] focus-within:ring-opacity-50 ${formErrors.phone ? "ring-2 ring-red-500 ring-opacity-50" : ""}`}
            >
              <RequiredLabel text="Số điện thoại" />
              <input
                type="tel"
                placeholder="Nhập số điện thoại"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                className="w-full bg-transparent outline-none text-[#181818] text-[14px] leading-[18px] font-mulish placeholder:text-[#BDBDBD] pr-8"
                required
                disabled={isSubmitting}
              />
            </div>

            {formErrors.phone && (
              <div className="absolute top-full my-1 left-0 right-0 z-10">
                <span className="text-red-500 text-xs bg-white px-2 line-clamp-2">
                  {formErrors.phone}
                </span>
              </div>
            )}
          </div>
          <div className="relative mb-6">
            <div
              className={`bg-[#F8F8F8] rounded-lg px-4 py-1.5 w-full transition-all hover:bg-[#f0f0f0] focus-within:bg-[#f0f0f0] focus-within:ring-2 focus-within:ring-[#2d5bff] focus-within:ring-opacity-50${formErrors.email ? "ring-2 ring-red-500 ring-opacity-50" : ""}`}
            >
              <RequiredLabel text="Email nhận thông tin" isRequired={false} />
              <input
                type="email"
                placeholder="Nhập email"
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                className="w-full bg-transparent outline-none text-[#181818] text-[14px] leading-[18px] font-mulish placeholder:text-[#BDBDBD] pr-8"
                disabled={isSubmitting}
              />
            </div>

            {formErrors.email && (
              <div className="absolute top-full mt-1 left-0 right-0 z-10">
                <span className="text-red-500 text-xs bg-white px-2 line-clamp-2">
                  {formErrors.email}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Desktop Layout - Three Column Grid */}
        <div className="hidden lg:grid lg:grid-cols-3 lg:gap-4 lg:mb-8">
          <div className="relative">
            <div
              className={`bg-[#F8F8F8] rounded-lg px-4 py-1.5 w-full transition-all hover:bg-[#f0f0f0] focus-within:bg-[#f0f0f0] focus-within:ring-2 focus-within:ring-[#2d5bff] focus-within:ring-opacity-50 ${formErrors.name ? "ring-2 ring-red-500 ring-opacity-50" : ""}`}
            >
              <RequiredLabel text="Tên người đi" />
              <div className="flex items-center relative">
                <input
                  type="text"
                  placeholder="Nhập tên người đi"
                  value={customerName}
                  onChange={(e) => {
                    const value = e.target.value;
                    if (value.length <= 30) {
                      setCustomerName(value);
                    }
                  }}
                  maxLength={30}
                  className="w-full bg-transparent outline-none text-[#181818] text-[14px] leading-[18px] font-mulish placeholder:text-[#BDBDBD] pr-8"
                  required
                  disabled={isSubmitting}
                />
              </div>
            </div>

            {formErrors.name && (
              <div className="absolute top-full left-0 right-0 z-10">
                <span className="text-red-500 text-xs bg-white px-2 line-clamp-2">
                  {formErrors.name}
                </span>
              </div>
            )}
          </div>
          <div className="relative">
            <div
              className={`bg-[#F8F8F8] rounded-lg px-4 py-1.5 w-full transition-all hover:bg-[#f0f0f0] focus-within:bg-[#f0f0f0] focus-within:ring-2 focus-within:ring-[#2d5bff] focus-within:ring-opacity-50 ${formErrors.phone ? "ring-2 ring-red-500 ring-opacity-50" : ""}`}
            >
              <RequiredLabel text="Số điện thoại" />
              <div className="flex items-center relative">
                <input
                  type="tel"
                  placeholder="Nhập số điện thoại"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  className="w-full bg-transparent outline-none text-[#181818] text-[14px] leading-[18px] font-mulish placeholder:text-[#BDBDBD] pr-8"
                  required
                  disabled={isSubmitting}
                />
              </div>
            </div>
            <div className="relative h-1.5">
              {formErrors.phone && (
                <div className="absolute top-full left-0 right-0 z-10">
                  <span className="text-red-500 text-xs bg-white px-2 line-clamp-2">
                    {formErrors.phone}
                  </span>
                </div>
              )}
            </div>
          </div>
          <div className="relative">
            <div
              className={`bg-[#F8F8F8] rounded-lg px-4 py-1.5 w-full transition-all hover:bg-[#f0f0f0] focus-within:bg-[#f0f0f0] focus-within:ring-2 focus-within:ring-[#2d5bff] focus-within:ring-opacity-50 ${formErrors.email ? "ring-2 ring-red-500 ring-opacity-50" : ""}`}
            >
              <RequiredLabel text="Email nhận thông tin" isRequired={false} />
              <div className="flex items-center relative">
                <input
                  type="email"
                  placeholder="Nhập email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  className="w-full bg-transparent outline-none text-[#181818] text-[14px] leading-[18px] font-mulish placeholder:text-[#BDBDBD] pr-8"
                  disabled={isSubmitting}
                />
              </div>
            </div>
            {formErrors.email && (
              <div className="absolute top-full left-0 right-0 z-10">
                <span className="text-red-500 text-xs bg-white px-2">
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
              className={`text-sm cursor-pointer line-clamp-2 gap-1 ${formErrors.terms ? "text-red-500" : "text-[#181818]"}`}
              onClick={() => setAcceptTerms(!acceptTerms)}
            >
              <span
                className={`underline ${formErrors.terms ? "text-red-500" : "text-blue-600"}`}
              >
                Chấp nhận điều khoản
              </span>{" "}
              đặt vé & chính sách bảo mật thông tin.
            </Label>
          </div>
        </div>
      </div>
    );
  }
);

ContactFormSection.displayName = "ContactFormSection";

export default ContactFormSection;
