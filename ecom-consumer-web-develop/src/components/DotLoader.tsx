import React, { useState, useEffect } from "react";

// DotLoader animation component
export const DotLoader: React.FC = () => {
  const [active, setActive] = useState(0);
  useEffect(() => {
    const interval = setInterval(() => {
      setActive((prev) => (prev + 1) % 3);
    }, 300);
    return () => clearInterval(interval);
  }, []);
  return (
    <div className="flex gap-1 items-end h-6">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className={`block w-2 h-2 rounded-full bg-[#2D5BFF] transition-transform duration-200 ${active === i ? "-translate-y-1 scale-110" : "opacity-60"
            }`}
          style={{
            transform: active === i ? "translateY(-6px) scale(1.2)" : "none",
          }}
        />
      ))}
    </div>
  );
};
