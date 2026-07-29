const InfoPanel = () => (
  <div className="w-[260px] bg-white border rounded-lg p-3 flex flex-col gap-2 text-[13px] leading-tight">
    {/* Nhóm 1: Camera */}
    <div className="font-semibold text-[13px] mb-1">Chi tiết camera</div>
    <div>
      <span className="font-semibold">Tên camera:</span>{' '}
      <span className="font-normal">Camera 1</span>
    </div>
    <div>
      <span className="font-semibold">Vị trí phát hiện sự kiện:</span>{' '}
      <span className="font-normal">Sảnh chính</span>
    </div>
    <div>
      <span className="font-semibold">Khu vực phát hiện sự kiện:</span>{' '}
      <span className="font-normal">Sảnh chính</span>
    </div>
    <div>
      <span className="font-semibold">Thời gian:</span>{' '}
      <span className="font-normal">hh:mm, dd/mm/yyyy</span>
    </div>
    {/* Nhóm 2: Sự kiện vi phạm */}
    <div className="font-semibold text-[13px] mt-2 mb-1">Sự kiện vi phạm</div>
    <div>
      <span className="font-semibold">Loại cảnh báo:</span>{' '}
      <span className="font-normal">An ninh</span>
    </div>
    <div>
      <span className="font-semibold">Đối tượng:</span>{' '}
      <span className="font-normal">Người lạ</span>
    </div>
    <div>
      <span className="font-semibold">Loại vi phạm:</span>{' '}
      <span className="font-normal">Tụ tập đông người</span>
    </div>
    <a href="#" className="text-primary underline text-xs mt-1 mb-1">
      Xem vị trí vi phạm tại bản đồ số
    </a>
    {/* Nhóm 3: Thuộc tính nhận dạng */}
    <div className="font-semibold text-[13px] mt-2 mb-1">
      Thuộc tính nhận dạng
    </div>
    <div>
      <span className="font-semibold">Phân loại:</span>{' '}
      <span className="font-normal">con người</span>
    </div>
    <div>
      <span className="font-semibold">Giới tính:</span>{' '}
      <span className="font-normal">nam</span>
    </div>
    <div>
      <span className="font-semibold">Độ tuổi:</span>{' '}
      <span className="font-normal">10 tuổi</span>
    </div>
    <div>
      <span className="font-semibold">Màu tóc:</span>{' '}
      <span className="font-normal">đen</span>
    </div>
    <div>
      <span className="font-semibold">Màu áo:</span>{' '}
      <span className="font-normal">trắng</span>
    </div>
    <div>
      <span className="font-semibold">Màu quần:</span>{' '}
      <span className="font-normal">đen</span>
    </div>
  </div>
)

export default InfoPanel
