import React, { useState } from 'react';
import carpenterImg from '../../assets/carpenter.jpeg';
import businessImg from '../../assets/business.jpeg';
import familyImg from '../../assets/fimaly.jpeg';

const Home = ({ onServiceClick }) => {
  const services = [
    { title: "Plumber", icon: "🔧", description: "Fix leaks and pipe issues" },
    { title: "Electrician", icon: "⚡", description: "Electrical repairs & installation" },
    { title: "Carpenter", icon: "🔨", description: "Wood work & repairs" },
    { title: "AC Repair", icon: "💨", description: "AC maintenance & repair" },
    { title: "Painter", icon: "🎨", description: "Interior & exterior painting" },
    { title: "General Repair", icon: "🛠️", description: "All general repairs" },
  ];

  return (
    <div className="pt-20">
      {/* Hero Section */}
      <div
        className="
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
        "
        style={{ backgroundImage: `url(${carpenterImg})` }}
      >
        <h1 className="text-5xl md:text-6xl font-extrabold text-white mb-4 leading-tight drop-shadow-lg">
          Your Trusted Home <br className="hidden sm:inline"/> Service Expert
        </h1>
        <p className="text-2xl font-bold text-white max-w-3xl drop-shadow-md">
          Professional technicians ready to fix your problems
        </p>
      </div>

      {/* Our Services Section */}
      <div className="w-full bg-[#F4E1CC] py-16 flex flex-col items-center">
        <h1 className="text-4xl font-semibold text-blue-700 mb-12">Our Services</h1>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 w-[90%] max-w-6xl">
          {services.map((service, index) => (
            <div
              key={index}
              onClick={() => onServiceClick(service)}
              className="bg-white rounded-3xl shadow-lg p-10 flex flex-col items-center text-center hover:scale-105 transition-transform cursor-pointer hover:shadow-2xl hover:bg-blue-50"
            >
              <div className="text-6xl mb-6">{service.icon}</div>
              <h2 className="text-2xl font-semibold text-blue-700 mb-2">{service.title}</h2>
              <p className="text-gray-500 mb-4">{service.description}</p>
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  onServiceClick(service);
                }}
                className="mt-4 bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition font-semibold"
              >
                Book Now
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* About Section with Image */}
      <div className="w-full bg-white py-20 flex flex-col items-center">
        <h1 className="text-4xl font-semibold text-blue-700 mb-10">About Fixly</h1>
        <div className="w-[90%] max-w-6xl grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          <div
            className="rounded-3xl shadow-lg h-80 bg-cover bg-center"
            style={{ backgroundImage: `url(${businessImg})` }}
          />
          <div className="bg-[#F4E1CC] rounded-3xl p-10 shadow-lg">
            <p className="text-black text-lg leading-relaxed mb-6">
              Fixly is Nepal's premier home service platform, connecting you with 
              verified and trained professionals. We ensure quality service with 
              free redo guarantee and secure payment options. Your satisfaction is our priority.
            </p>
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white p-4 rounded-lg shadow text-center">
                <p className="text-2xl font-bold text-blue-600">1000+</p>
                <p className="text-gray-600">Services Done</p>
              </div>
              <div className="bg-white p-4 rounded-lg shadow text-center">
                <p className="text-2xl font-bold text-blue-600">500+</p>
                <p className="text-gray-600">Verified Staff</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Family Section */}
      <div className="w-full bg-gray-100 py-16 flex flex-col items-center">
        <h1 className="text-4xl font-semibold text-blue-700 mb-10">Why Choose Fixly?</h1>
        <div className="w-[90%] max-w-6xl grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          <div className="bg-white rounded-3xl p-10 shadow-lg">
            <ul className="space-y-4">
              <li className="flex items-center text-lg">
                <span className="text-green-500 text-2xl mr-4">✓</span>
                <span className="text-gray-800">24/7 Emergency Services</span>
              </li>
              <li className="flex items-center text-lg">
                <span className="text-green-500 text-2xl mr-4">✓</span>
                <span className="text-gray-800">Verified & Trained Professionals</span>
              </li>
              <li className="flex items-center text-lg">
                <span className="text-green-500 text-2xl mr-4">✓</span>
                <span className="text-gray-800">Free Re-do Guarantee</span>
              </li>
              <li className="flex items-center text-lg">
                <span className="text-green-500 text-2xl mr-4">✓</span>
                <span className="text-gray-800">Transparent Pricing</span>
              </li>
              <li className="flex items-center text-lg">
                <span className="text-green-500 text-2xl mr-4">✓</span>
                <span className="text-gray-800">Secure Payment Options</span>
              </li>
            </ul>
          </div>
          <div
            className="rounded-3xl shadow-lg h-80 bg-cover bg-center"
            style={{ backgroundImage: `url(${familyImg})` }}
          />
        </div>
      </div>
    </div>
  );
};

export default Home;
