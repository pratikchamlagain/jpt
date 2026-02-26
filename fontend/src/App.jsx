import { useState } from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Navbar from "./components/Navbar.jsx"
import Footer from "./components/Footer.jsx"
import BookingModal from "./components/BookingModal.jsx"
import Home from "./pages/Home.jsx"
import Services from "./pages/Services.jsx"
import MyBookings from "./pages/MyBookings.jsx"
import Contact from "./pages/Contact.jsx"
import Auth from "./pages/Auth.jsx"
import Landing from "./pages/Landing.jsx"

function App() {
  const [selectedService, setSelectedService] = useState(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isLoggedIn, setIsLoggedIn] = useState(false)

  const handleServiceClick = (service) => {
    setSelectedService(service)
    setIsModalOpen(true)
  }

  const handleBookingSubmit = (bookingData) => {
    console.log('Booking submitted:', bookingData)
    alert(`✅ Booking request for ${bookingData.service} submitted!\nWe'll contact you soon at ${bookingData.phone}`)
    setIsModalOpen(false)
  }

  return (
    <Router>
      <div className="min-h-screen flex flex-col bg-white">
        <Navbar isLoggedIn={isLoggedIn} />
        
        <div className="grow">
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/home" element={<Home onServiceClick={handleServiceClick} />} />
            <Route path="/services" element={<Services onServiceClick={handleServiceClick} />} />
            <Route path="/bookings" element={<MyBookings />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/auth" element={<Auth />} />
          </Routes>
        </div>

        <BookingModal 
          isOpen={isModalOpen}
          service={selectedService}
          onClose={() => setIsModalOpen(false)}
          onSubmit={handleBookingSubmit}
        />
        
        <Footer />
      </div>
    </Router>
  )
}

export default App
