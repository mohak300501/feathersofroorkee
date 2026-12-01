import { Routes, Route } from 'react-router-dom'
import { useAuth } from './contexts/AuthContext'
import Navbar from './components/General/Navbar'
import Footer from './components/General/Footer'
import LoadingSpinner from './components/General/LoadingSpinner'
import { lazy, Suspense, useEffect } from 'react'
import About from './pages/About'
import Team from './pages/Team'
import Guidelines from './pages/Guidelines'
import Terms from './pages/Terms'

// Lazy load pages
const Home = lazy(() => import('./pages/Home'))
const Login = lazy(() => import('./pages/Login'))
const SignUp = lazy(() => import('./pages/SignUp'))
const ForgotPassword = lazy(() => import('./pages/ForgotPassword'))
const BirdDetail = lazy(() => import('./pages/BirdDetail'))
const AdminPanel = lazy(() => import('./pages/AdminPanel'))
const Walks = lazy(() => import('./pages/Walks'))
const WalkDetail = lazy(() => import('./pages/WalkDetail'))
const LeaderBoard = lazy(() => import('./pages/LeaderBoard'))
const CheckList = lazy(() => import('./pages/CheckList'))
const Binoculars = lazy(() => import('./pages/Binoculars'))
const Poems = lazy(() => import('./pages/Poems'))
const Projects = lazy(() => import('./pages/Projects'))
const Events = lazy(() => import('./pages/Events'))
const Stats = lazy(() => import('./pages/Stats'))
const Profile = lazy(() => import('./pages/Profile'))
const PublicProfile = lazy(() => import('./pages/PublicProfile'))

function App() {
  useEffect(() => {
    const key = 'visit-counted';

    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, 'true');

    fetch('/api/General/countVisits', {
      method: 'POST'
    }).catch(console.error);
  }, []);

  const { user, loading } = useAuth()

  if (loading) {
    return <LoadingSpinner />
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="container mx-auto px-4 py-8 flex-1">
        <Suspense fallback={<LoadingSpinner />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/bird/:commonCode" element={<BirdDetail />} />
            <Route path="/walks" element={<Walks />} />
            <Route path="/walk/:walkCode" element={<WalkDetail />} />
            <Route path="/binoculars" element={<Binoculars />} />
            <Route path="/leaderboard" element={<LeaderBoard />} />
            <Route path="/checklist" element={<CheckList />} />
            <Route path="/poems" element={<Poems />} />
            <Route path="/projects" element={<Projects />} />
            <Route path="/events" element={<Events />} />
            <Route path="/stats" element={<Stats />} />
            <Route path="/profile/:username" element={<PublicProfile />} />
            <Route path="/about" element={<About />} />
            <Route path="/team" element={<Team />} />
            <Route path="/guidelines" element={<Guidelines />} />
            <Route path="/terms" element={<Terms />} />
            {!user && (
              <>
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<SignUp />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
              </>
            )}
            {user && (
              <>
                <Route path="/admin" element={<AdminPanel />} />
                <Route path="/profile" element={<Profile />} />
              </>
            )}
          </Routes>
        </Suspense>
      </main>
      <Footer />
    </div>
  )
}

export default App 