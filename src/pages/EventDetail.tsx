/**
 * Single event placeholder.
 */
import { useParams } from 'react-router-dom'

/** Event detail by route id. */
export function EventDetail() {
  const { id } = useParams()

  return (
    <main className="p-6">
      <h1 className="text-xl font-semibold text-gray-900">Event</h1>
      <p className="mt-2 text-sm text-gray-500">Event {id ?? ''} details will show here.</p>
    </main>
  )
}
