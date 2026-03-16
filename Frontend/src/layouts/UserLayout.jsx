import { Outlet } from 'react-router-dom'
import Navbar from '../components/user/Navbar'
import Footer from '../components/user/Footer'
 
// This is the ONLY place Navbar is rendered for user pages.
// Never import Navbar inside any page component — it will double up!
export default function UserLayout() {
  return (
    <>
      <Navbar />       {/* Renders once at the top */}
      <main className="flex-grow-1">
        <Outlet />     {/* Each page renders here */}
      </main>
      <Footer />
    </>
  )
}
