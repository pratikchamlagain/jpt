import React, { useState } from 'react';
import BookingModal from '../BookingModal.jsx';

const NavBar = () => {
  const [selectedService, setSelectedService] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const services = [
    { title: "Plumber", icon: "🔧" },
    { title: "Electrician", icon: "⚡" },
    { title: "Carpenter", icon: "🔨" },
    { title: "AC Repair", icon: "💨" },
    { title: "Painter", icon: "🎨" },
    { title: "General Repair", icon: "🛠️" },
  ];

  const handleServiceClick = (service) => {
    setSelectedService(service);
    setIsModalOpen(true);
  };

  const handleBookingSubmit = (bookingData) => {
    console.log('Booking submitted:', bookingData);
    alert(`✅ Booking request for ${bookingData.service} submitted!\nWe'll contact you soon at ${bookingData.phone}`);
    setIsModalOpen(false);
  };

  return (
    <>
      {/* Navbar */}
      <nav className="bg-gradient-to-rshadow-lg p-4 bg-amber-100 fixed w-full top-0 left-0 z-10">
        <div className="container mx-auto flex justify-between items-center">

          <div className="flex items-center space-x-2">
            <span className="text-black text-2xl font-semibold tracking-wide">
              Fixly
            </span>
          </div>

          <button
            className="
              bg-amber-200
              text-black 
              font-medium 
              py-3 
              px-7 
              rounded-full 
              transition 
              duration-300
              shadow-xl
              bg-opacity-80
              backdrop-blur-sm
            "
          >
            Login / Register
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <div
        className="
          bg-[url('src/assets/carpenter.jpeg')]
          bg-cover 
          bg-center 
          h-96 
          w-full
          flex 
          flex-col 
          justify-center 
          items-center 
          text-center
          px-4
          mt-16
        "
      >
        <h1 className="text-5xl md:text-6xl font-extrabold text-white mb-4 leading-tight">
          Your Trusted Home <br className="hidden sm:inline"/> Service Expert
        </h1>

        <p className="text-2xl font-bold text-white max-w-3xl">
          Professional technicians ready to fix your problems with quality service and guaranteed satisfaction
        </p>
      </div>

      {/* Our Services Section */}
      <div className="w-full bg-[#F4E1CC] py-16 flex flex-col items-center">
        <h1 className="text-4xl font-semibold text-blue-700 mb-12">
          Our Services
        </h1>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 w-[90%] max-w-6xl">
          {services.map((service, index) => (
            <div
              key={index}
              className="bg-white rounded-3xl shadow-lg p-10 flex flex-col items-center text-center hover:scale-105 transition-transform cursor-pointer"
            >
              <div className="text-6xl mb-6 opacity-70">{service.icon}</div>

              <h2 className="text-2xl font-semibold text-blue-700 mb-2">
                {service.title}
              </h2>

              <p className="text-gray-500">Expert service at your doorstep</p>
            </div>
          ))}
        </div>
      </div>
      <div className="w-full bg-white py-20 flex flex-col items-center">

  <h1 className="text-4xl font-semibold text-blue-700 mb-10">
    About Fixly
  </h1>

  {/* Main Card with Image + Description */}
  <div className="bg-[#F4E1CC] w-[90%] max-w-6xl rounded-3xl p-10 shadow-lg border border-[#f3d8bd]">

    <img 
      src="src/assets/business.jpeg" 
      alt="About Fixly"
      className="w-full h-64 object-cover rounded-2xl mb-8"
    />

    <p className="text-black text-center text-lg leading-relaxed">
      Fixly is Nepal's premier home service platform, connecting you with 
      verified and trained professionals. We ensure quality service with our 
      free redo guarantee and secure payment options through Khalti. 
      Your satisfaction is our priority.
    </p>

    <div className="grid grid-cols-1 md:grid-cols-2 gap-10 w-[90%] max-w-6xl mt-14">

    <div className="bg-white rounded-3xl shadow-lg p-8 border border-blue-100">
      <img 
        src="src/assets/wall.jpeg" 
        alt="Expert Technicians"
        className="w-full h-48 object-cover rounded-2xl mb-6"
      />
      <h2 className="text-2xl font-semibold text-blue-700 mb-2">
        Expert Technicians
      </h2>
      <p className="text-black text-lg">
        Fully trained and verified professionals at your service
      </p>
      
    </div>

    <div className="bg-white rounded-3xl shadow-lg p-8 border border-blue-100">
      <img 
        src="src/assets/fimaly.jpeg" 
        alt="Happy Customers"
        className="w-full h-48 object-cover rounded-2xl mb-6"
      />
      <h2 className="text-2xl font-semibold text-blue-700 mb-2">
        Happy Customers
      </h2>
      <p className="text-black text-lg">
        Thousands of satisfied customers across Nepal
      </p>
    </div>

  </div>

    
  </div>

  {/* Features Section */}
  

</div>


    </>
  );
};

export default NavBar;
