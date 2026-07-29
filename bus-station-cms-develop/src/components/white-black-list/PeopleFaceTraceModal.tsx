import { CustomModal } from '@/components/ui/custom-modal'
import PersonTimeline from '@/components/diary/people-faces/PersonTimeline'
import PersonMap3D from '@/components/diary/people-faces/PersonMap3D'

export default function PeopleFaceTraceModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean
  onClose: () => void
}) {
  return (
    <CustomModal
      isOpen={isOpen}
      onClose={onClose}
      title={<span className="text-xl font-extrabold">Truy vết</span>}
      contentClassName="p-5"
    >
      <div className="flex h-[80vh] gap-3 bg-white overflow-hidden min-w-[900px]">
        {/* Left: Timeline */}
        <div className="w-1/3">
          <PersonTimeline />
        </div>
        {/* Right: Map 3D (placeholder) */}
        <div className="w-2/3">
          <PersonMap3D />
        </div>
      </div>
    </CustomModal>
  )
}
