/**
 * EmployeeAvatarCard: Hiển thị avatar, tên file ảnh, dung lượng ảnh của nhân viên.
 * Props:
 * - avatarUrl: string | null
 * - fullName: string
 * - imageName: string
 * - imageSizeMb: string | number
 */
const EmployeeAvatarCard = ({
  avatarUrl,
  fullName,
  imageName,
  imageSizeMb,
}: {
  avatarUrl?: string | null
  fullName: string
  imageName: string
  imageSizeMb: string | number
}) => (
  <div className="flex flex-col items-center min-w-[160px] max-w-[200px]">
    <div className="w-[120px] h-[120px] rounded-xl overflow-hidden bg-gray-100 mb-2">
      <img
        src={avatarUrl || '/logo.svg'}
        alt={fullName}
        className="object-cover w-full h-full"
        loading="lazy"
      />
    </div>
    <div className="text-xs font-bold text-[#181818] truncate w-full text-center">
      {imageName}
    </div>
    <div className="text-xs text-[#5C5C5C] text-center">{imageSizeMb} Mb</div>
  </div>
)

export default EmployeeAvatarCard
