/**
 * App routes inside the phone frame.
 */
import { Navigate, Route, Routes } from 'react-router-dom'
import { RequireRole } from './components/RequireRole'
import { ToastProvider } from './components/Toast'
import { AppLayout } from './layouts/AppLayout'
import { PhoneFrame } from './layouts/PhoneFrame'
import { Attendees } from './pages/Attendees'
import { Calendar } from './pages/Calendar'
import { ClubPage } from './pages/ClubPage'
import { Clubs } from './pages/Clubs'
import { CreateEvent } from './pages/CreateEvent'
import { EditClubProfile } from './pages/EditClubProfile'
import { EditEvent } from './pages/EditEvent'
import { EventDetail } from './pages/EventDetail'
import { Help } from './pages/Help'
import { Home } from './pages/Home'
import { Legal } from './pages/Legal'
import { MyEvents } from './pages/MyEvents'
import { MyTickets } from './pages/MyTickets'
import { Profile } from './pages/Profile'
import { RoleSelect } from './pages/RoleSelect'
import { Saved } from './pages/Saved'
import { ScanTicket } from './pages/ScanTicket'
import { Search } from './pages/Search'
import { Settings } from './pages/Settings'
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
              <Route
                path="/event/:id/edit"
                element={
                  <RequireRole role="club" redirectTo="/home">
                    <EditEvent />
                  </RequireRole>
                }
              />
              <Route
                path="/event/:id/attendees"
                element={
                  <RequireRole role="club" redirectTo="/home">
                    <Attendees />
                  </RequireRole>
                }
              />
              <Route
                path="/ticket/:id"
                element={
                  <RequireRole role="student" redirectTo="/profile">
                    <Ticket />
                  </RequireRole>
                }
              />
              <Route
                path="/tickets"
                element={
                  <RequireRole role="student" redirectTo="/profile">
                    <MyTickets />
                  </RequireRole>
                }
              />
              <Route
                path="/saved"
                element={
                  <RequireRole role="student" redirectTo="/profile">
                    <Saved />
                  </RequireRole>
                }
              />
              <Route
                path="/my-events"
                element={
                  <RequireRole role="club" redirectTo="/home">
                    <MyEvents />
                  </RequireRole>
                }
              />
              <Route path="/profile" element={<Profile />} />
              <Route
                path="/profile/edit"
                element={
                  <RequireRole role="club" redirectTo="/home">
                    <EditClubProfile />
                  </RequireRole>
                }
              />
              <Route path="/settings" element={<Settings />} />
              <Route path="/help" element={<Help />} />
              <Route path="/legal" element={<Legal />} />
              <Route path="/clubs" element={<Clubs />} />
              <Route path="/club/:id" element={<ClubPage />} />
              <Route
                path="/create-event"
                element={
                  <RequireRole role="club" redirectTo="/home">
                    <CreateEvent />
                  </RequireRole>
                }
              />
              <Route
                path="/scan"
                element={
                  <RequireRole role="club" redirectTo="/home">
                    <ScanTicket />
                  </RequireRole>
                }
              />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </ToastProvider>
    </PhoneFrame>
  )
}
