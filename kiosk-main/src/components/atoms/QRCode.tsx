import React, { useEffect, useRef } from "react";
import QRCode from "qrcode";

interface QRCodeProps {
  data: string;
  size?: number;
  className?: string;
  alt?: string;
}

export const QRCodeComponent: React.FC<QRCodeProps> = ({
  data,
  size = 225,
  className = "",
  alt = "QR Code",
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const generateQR = async () => {
      if (!canvasRef.current || !data) return;

      try {
        await QRCode.toCanvas(canvasRef.current, data, {
          width: size,
          margin: 2,
          color: {
            dark: "#000000",
            light: "#FFFFFF",
          },
        });
      } catch (error) {
        console.error("Error generating QR code:", error);
      }
    };

    generateQR();
  }, [data, size]);

  if (!data) {
    return (
      <div
        className={`bg-gray-100 flex items-center justify-center ${className}`}
        style={{ width: size, height: size }}
      >
        <span className="text-gray-500 text-sm">No QR data</span>
      </div>
    );
  }

  return (
    <canvas
      ref={canvasRef}
      className={className}
      style={{ width: size, height: size }}
      aria-label={alt}
    />
  );
};
