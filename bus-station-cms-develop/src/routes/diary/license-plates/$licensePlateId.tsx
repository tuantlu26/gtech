import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/diary/license-plates/$licensePlateId')({
  component: RouteComponent,
})

function RouteComponent() {
  return <div>Hello "/diary/license-plates/$licensePlateId"!</div>
}
