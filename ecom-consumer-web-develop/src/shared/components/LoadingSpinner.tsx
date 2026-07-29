import React from "react";

export const LoadingSpinner: React.FC = React.memo(() => (
  <div className="flex items-center justify-center min-h-screen bg-[#F4F5F7]">
    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#2D5BFF]"></div>
  </div>
));
