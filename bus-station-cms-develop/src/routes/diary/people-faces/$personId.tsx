import { createFileRoute } from '@tanstack/react-router'
import PersonTimeline from '@/components/diary/people-faces/PersonTimeline'
import PersonMap3D from '@/components/diary/people-faces/PersonMap3D'

export const Route = createFileRoute('/diary/people-faces/$personId')({
  component: PeopleFaceTracePage,
})

function PeopleFaceTracePage() {
  return (
    <div className="h-screen overflow-hidden">
      <p className="text-xl font-extrabold p-5">Truy vết</p>
      <div className="flex h-[calc(100vh-100px)] gap-3 p-5 bg-white overflow-hidden">
        {/* Left: Timeline */}
        <div className="w-1/3">
          <PersonTimeline />
        </div>

        {/* Right: Map 3D (placeholder) */}
        <div className="w-2/3">
          <PersonMap3D />
        </div>
      </div>
    </div>
  )
}
