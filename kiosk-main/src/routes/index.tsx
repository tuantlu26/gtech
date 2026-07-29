import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, useEffect, useCallback } from "react";
import { GuideIcon, LanguageVerify } from "../components/icons";
import { useTranslation } from "../hooks/useTranslation";
import aivsLogo from "../assets/aivs.png";

export const Route = createFileRoute("/")({
  component: Index,
});

interface LanguageOption {
  code: string;
  label: string;
}

function Index() {
  const navigate = useNavigate();
  const { t, currentLanguage, changeLanguage } = useTranslation();
  const [isAnimating, setIsAnimating] = useState(false);

  const languages: LanguageOption[] = [
    { code: "vi", label: "VN" },
    { code: "en", label: "EN" },
  ];

  // Animate logo on mount
  useEffect(() => {
    const timer = setTimeout(() => setIsAnimating(true), 100);
    return () => clearTimeout(timer);
  }, []);

  const handleLanguageChange = useCallback(
    async (langCode: string) => {
      await changeLanguage(langCode);
    },
    [changeLanguage]
  );

  const handleGuideClick = useCallback(() => {
    navigate({ to: "/guide" });
  }, [navigate]);

  const handleLogoClick = useCallback(() => {
    // Navigate to booking page (the old index content)
    navigate({ to: "/booking" });
  }, [navigate]);

  return (
    <>
      <style
        dangerouslySetInnerHTML={{
          __html: `
                @keyframes breathe {
                    0%, 100% { transform: scale(1); }
                    50% { transform: scale(1.05); }
                }
                `,
        }}
      />
      <div
        className="min-h-screen w-full relative overflow-hidden"
        style={{
          background:
            "linear-gradient(135deg, #2D5BFF 0%, #4A90E2 35%, #87CEEB 70%, #F0F8FF 100%)",
        }}
      >
        {/* Header Section */}
        <div className="absolute top-0 left-0 right-0 z-10 p-6 md:p-8">
          <div className="flex justify-between items-center h-[52px] w-full">
            {/* Language Selection */}
            <div className="flex gap-2 items-center flex-shrink-0">
              {languages.map((lang) => (
                <button
                  key={lang.code}
                  onClick={() => handleLanguageChange(lang.code)}
                  className={`
                  flex items-center justify-center transition-all duration-300
                  text-center text-xl font-extrabold leading-8 tracking-normal
                  w-auto h-auto rounded-[36px] px-5 py-3 gap-3 appearance-none
                  ${
                    currentLanguage === lang.code
                      ? "bg-white text-blue-600 border-2 border-blue-600 shadow-lg"
                      : "text-white border border-white/70"
                  }
                `}
                  style={
                    currentLanguage !== lang.code
                      ? {
                          backgroundColor: "rgba(255, 255, 255, 0.15)",
                        }
                      : {}
                  }
                >
                  {currentLanguage === lang.code && <LanguageVerify />}
                  {lang.label}
                </button>
              ))}
            </div>

            {/* Guide Button */}
            <button
              onClick={handleGuideClick}
              className="
              flex items-center justify-center text-white border border-white/30
              transition-all duration-300 text-center flex-shrink-0
              text-xl font-extrabold leading-7 tracking-normal
              h-[52px] rounded-[36px] px-5 py-3 gap-3
            "
              style={{ backgroundColor: "rgba(255, 255, 255, 0.15)" }}
            >
              <GuideIcon />
              {t("common.guide")}
            </button>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex items-center justify-center min-h-screen">
          <button
            onClick={handleLogoClick}
            className="
            relative transform transition-all duration-1000 ease-in-out
            active:scale-95 flex flex-col items-center justify-center
            w-[516px] h-auto rounded-[20px]
            pt-[113px] pr-[68px] pb-[113px] pl-[68px]
            border border-white/30 backdrop-blur-[10px]
          "
            style={{
              transform: isAnimating ? "scale(1)" : "scale(0.8)",
              opacity: isAnimating ? 1 : 0,
              animation: isAnimating
                ? "breathe 3s ease-in-out infinite"
                : "none",
              backgroundColor: "rgba(255, 255, 255, 0.15)",
            }}
          >
            {/* Pulse animation ring */}
            <div
              className="
            absolute inset-0 border-2 border-white/20
            animate-pulse transition-all duration-300
            rounded-[20px]
          "
            />

            {/* Logo container */}
            <div className="relative z-10">
              <img
                src={aivsLogo}
                alt="AVIS"
                className="object-contain filter drop-shadow-lg w-auto h-auto max-w-full"
              />
            </div>
          </button>
        </div>

        {/* Bottom gradient overlay for visual depth */}
        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-blue-900/20 to-transparent pointer-events-none" />
      </div>
    </>
  );
}
