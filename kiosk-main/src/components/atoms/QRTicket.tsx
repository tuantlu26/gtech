import { useState, useEffect } from 'react';
import { generateQRFromTicketNumber } from '../../shared/lib/qrUtils';

interface QRTicketProps {
  ticketNumber: string;
  size?: number;
  className?: string;
  alt?: string;
}

export const QRTicket: React.FC<QRTicketProps> = ({
  ticketNumber,
  size = 87,
  className = '',
  alt = 'QR Code',
}) => {
  const [qrDataURL, setQrDataURL] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const generateQR = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const dataURL = await generateQRFromTicketNumber(ticketNumber, {
          width: size * 2, // Higher resolution for better quality
          margin: 1,
          errorCorrectionLevel: 'M',
        });
        setQrDataURL(dataURL);
      } catch (err) {
        console.error('Error generating QR code:', err);
        setError('Failed to generate QR code');
      } finally {
        setIsLoading(false);
      }
    };

    if (ticketNumber) {
      generateQR();
    }
  }, [ticketNumber, size]);

  if (isLoading) {
    return (
      <div
        className={`flex items-center justify-center bg-gray-100 rounded ${className}`}
        style={{ width: size, height: size }}
      >
        <div className="text-xs text-gray-500">Loading...</div>
      </div>
    );
  }

  if (error || !qrDataURL) {
    return (
      <div
        className={`flex items-center justify-center bg-gray-100 rounded ${className}`}
        style={{ width: size, height: size }}
      >
        <img
          src="/qr-default.png"
          alt={alt}
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  return (
    <div
      className={className}
      style={{ width: size, height: size }}
    >
      <img
        src={qrDataURL}
        alt={alt}
        className="w-full h-full object-cover"
      />
    </div>
  );
};