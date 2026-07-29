import React, { memo } from "react";

export const ContactAdvertiseSection: React.FC = memo(() => {
  return (
    <section className="bg-white py-[60px]">
      <div className="flex flex-col items-center gap-11 w-full max-w-[1440px] mx-auto">
        <h2 className="text-[2rem] font-extrabold text-[#7C7B7B] leading-[1.107] text-center whitespace-pre-line">
          {`Liên hệ quảng cáo:
+84988888888`}
        </h2>
      </div>
    </section>
  );
});

ContactAdvertiseSection.displayName = "ContactAdvertiseSection";
