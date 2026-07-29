export default function ImageDetailInfo({ info }: { info: any }) {
  return (
    <div className="flex-1 flex flex-col gap-1 p-2 text-sm">
      <div className="w-full aspect-video flex items-center justify-center">
        <img
          src={info.cameraImg}
          alt="detail"
          className="object-cover w-full h-full"
          style={{ maxHeight: 180 }}
        />
      </div>
      <div className="flex gap-2">
        <span className="text-[#181818] w-28 text-sm font-bold">
          Tên camera:
        </span>
        <span className="text-sm font-bold">{info.cameraName}</span>
      </div>
      <div className="flex gap-2">
        <span className="text-[#181818] w-28 text-sm font-bold">
          Vị trí camera:
        </span>
        <span className="text-sm font-bold">{info.cameraPosition}</span>
      </div>
      <div className="flex gap-2">
        <span className="text-[#181818] w-28 text-sm font-bold">Cảnh báo:</span>
        <span className="text-sm font-bold text-[#FF7F37]">{info.warning}</span>
      </div>
      <div className="flex gap-2">
        <span className="text-[#181818] w-28 text-sm font-bold">
          Thời gian:
        </span>
        <span className="text-sm font-bold">{info.time}</span>
      </div>
    </div>
  )
}
