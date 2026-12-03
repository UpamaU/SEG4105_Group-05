/**
 * App routes inside the phone frame.
 */
import { Navigate, Route, Routes } from 'react-router-dom'
import { ToastProvider } from './components/Toast'
import { AppLayout } from './layouts/AppLayout'
import { PhoneFrame } from './layouts/PhoneFrame'
import { Attendees } from './pages/Attendees'
import { Calendar } from './pages/Calendar'
import { ClubPage } from './pages/ClubPage'
import { CreateEvent } from './pages/CreateEvent'
import { EditClubProfile } from './pages/EditClubProfile'
import { EditEvent } from './pages/EditEvent'
import { EventDetail } from './pages/EventDetail'
import { Home } from './pages/Home'
import { MyEvents } from './pages/MyEvents'
import { MyTickets } from './pages/MyTickets'
import { Profile } from './pages/Profile'
import { RoleSelect } from './pages/RoleSelect'
import { Saved } from './pages/Saved'
import { ScanTicket } from './pages/ScanTicket'
import { Search } from './pages/Search'
import { Splash } from './pages/Splash'
import { Ticket } from './pages/Ticket'

/** Declares splash, role select, and tabbed screens. */
export default function App() {
  return (
    <PhoneFrame>
      <ToastProvider>
        <div className="flex min-h-0 flex-1 flex-col">
          <Routes>
            <Route path="/" element={<Splash />} />
            <Route path="/role" element={<RoleSelect />} />
            <Route element={<AppLayout />}>
              <Route path="/home" element={<Home />} />
              <Route path="/search" element={<Search />} />
              <Route path="/calendar" element={<Calendar />} />
              <Route path="/event/:id" element={<EventDetail />} />
              <Route path="/event/:id/edit" element={<EditEvent />} />
              <Route path="/event/:id/attendees" element={<Attendees />} />
              <Route path="/ticket/:id" element={<Ticket />} />
              <Route path="/tickets" element={<MyTickets />} />
              <Route path="/saved" element={<Saved />} />
              <Route path="/my-events" element={<MyEvents />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/profile/edit" element={<EditClubProfile />} />
              <Route path="/club/:id" element={<ClubPage />} />
              <Route path="/create-event" element={<CreateEvent />} />
              <Route path="/scan" element={<ScanTicket />} />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </ToastProvider>
    </PhoneFrame>
  )
}
