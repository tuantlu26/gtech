import React from "react";

export const StatusBar: React.FC = React.memo(() => (
  <div className="h-11 bg-white flex items-center justify-between px-6">
    <div className="text-sm font-semibold">9:41</div>
    <div className="flex items-center gap-1">
      <div className="w-4 h-2 bg-black opacity-30" />
      <div className="w-6 h-3 bg-black opacity-40" />
      <div className="w-5 h-3 bg-black" />
    </div>
  </div>
));
