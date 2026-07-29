import React from "react";
import { CloudArrowUpIcon } from "@heroicons/react/24/outline";

interface AvatarUploadProps {
  avatarUrl?: string;
  fileName?: string;
  fileSize?: string;
  onUpload?: () => void;
}

export const AvatarUpload: React.FC<AvatarUploadProps> = ({
  avatarUrl,
  fileName,
  fileSize,
  onUpload,
}) => {
  if (!avatarUrl) {
    return (
      <div className="flex flex-col gap-2 items-start">
        <button
          type="button"
          onClick={onUpload}
          className="w-[120px] h-[120px] bg-gray-100 rounded-lg flex flex-col items-center justify-center gap-2 hover:bg-gray-200 transition-colors border-2 border-dashed border-gray-300 hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
        >
          <CloudArrowUpIcon className="w-8 h-8 text-gray-400" />
          <span className="text-xs text-gray-500 font-medium">Upload</span>
        </button>
        <div className="flex flex-col text-xs w-[120px]">
          <span className="font-bold text-[#181818]">Chưa có ảnh</span>
          <span className="text-[#5c5c5c]">Tải lên ảnh đại diện</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2 items-start">
      <button
        type="button"
        onClick={onUpload}
        className="relative group focus:outline-none"
        style={{ border: "none", background: "none", padding: 0 }}
        tabIndex={0}
      >
        <img
          src={avatarUrl}
          alt="avatar"
          className="w-[120px] h-[120px] rounded-lg object-cover bg-gray-100 group-hover:brightness-90 transition"
        />
        <span className="absolute right-1 top-1 bg-white/25 rounded-lg p-1.5 hover:bg-white/40 transition pointer-events-none">
          <svg width="16" height="16" fill="none" viewBox="0 0 16 16">
            <circle cx="8" cy="2" r="1.5" fill="white" />
            <circle cx="8" cy="8" r="1.5" fill="white" />
            <circle cx="8" cy="14" r="1.5" fill="white" />
          </svg>
        </span>
        <span className="absolute left-0 right-0 bottom-0 bg-black/30 text-white text-xs rounded-b-lg py-1 opacity-0 group-hover:opacity-100 transition pointer-events-none">
          Đổi ảnh đại diện
        </span>
      </button>
      <div className="flex flex-col text-xs w-[120px]">
        <span className="font-bold text-[#181818] truncate">{fileName}</span>
        <span className="text-[#5c5c5c]">{fileSize}</span>
      </div>
    </div>
  );
};
