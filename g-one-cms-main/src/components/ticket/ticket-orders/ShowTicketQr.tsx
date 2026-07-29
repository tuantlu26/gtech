import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogClose } from '../../ui/dialog';
import { DownloadIcon } from 'lucide-react';

export default function ShowTicketQr({
  qrTicket,
  ticketNumber,
}: {
  qrTicket: string;
  ticketNumber: string;
}) {
  const [open, setOpen] = useState(false);
  const qrImgUrl = `https://api.qrserver.com/v1/create-qr-code/?data=${encodeURIComponent(qrTicket)}&size=200x200`;
  const handleDownloadQR = () => {
    const a = document.createElement('a');
    fetch(qrImgUrl)
      .then((res) => res.blob())
      .then((blob) => {
        const url = URL.createObjectURL(blob);
        a.href = url;
        a.download = `qr_link_${ticketNumber}.png`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      });
  };
  return (
    <>
      <button
        className="text-blue-600 hover:text-blue-800 underline"
        onClick={() => setOpen(true)}
        type="button"
      >
        Xem QR
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-xs w-full flex flex-col items-center">
          <DialogHeader>
            <DialogTitle>Mã QR bàn</DialogTitle>
          </DialogHeader>
          <img src={qrImgUrl} alt="QR Code" className="my-4 mx-auto" width={200} height={200} />
          <div className="text-xs text-muted-foreground justify-center text-center flex items-center gap-2">
            <button
              onClick={handleDownloadQR}
              className="py-1 border bg-gray-200 px-2 rounded flex items-center gap-1"
              type="button"
            >
              <DownloadIcon className="w-4 h-4" />
              <span>Tải QR</span>
            </button>
            {ticketNumber}
          </div>
          <DialogClose asChild>
            <button className="mt-2 px-4 py-1 rounded bg-gray-200 hover:bg-gray-300" type="button">
              Đóng
            </button>
          </DialogClose>
        </DialogContent>
      </Dialog>
    </>
  );
}
