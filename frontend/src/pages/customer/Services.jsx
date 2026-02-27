import React from 'react';
import plumberImg from '../../assets/plumber.jpg';
import carpenterImg from '../../assets/carpenter.jpeg';
import wallImg from '../../assets/wall.jpeg';
import businessImg from '../../assets/business.jpeg';
import familyImg from '../../assets/fimaly.jpeg';

const Services = ({ onServiceClick }) => {
  const serviceImages = {
    'Plumbing': plumberImg,
    'Electrical': wallImg,
    'Carpentry': carpenterImg,
    'AC Repair': businessImg,
    'Painting': familyImg,
    'General Repair': wallImg
  };

  const allServices = [
    {
      title: "Plumbing",
      icon: "🔧",
      description: "Professional plumbing services including repairs, installations, and maintenance",
      features: ["Leak repair", "Pipe installation", "Water heater repair", "24/7 emergency"],
      price: "From NPR 500"
    },
    {
      title: "Electrical",
      icon: "⚡",
      description: "Expert electrical services for your home",
      features: ["Wiring", "Circuit breaker", "Light installation", "Emergency repair"],
      price: "From NPR 600"
    },
    {
      title: "Carpentry",
      icon: "🔨",
      description: "Quality carpentry work for all your wooden fixtures",
      features: ["Door repair", "Furniture repair", "Cabinet making", "Custom work"],
      price: "From NPR 800"
    },
    {
      title: "AC Repair",
      icon: "💨",
      description: "AC maintenance and repair services",
      features: ["Cleaning", "Repair", "Installation", "Gas refill"],
      price: "From NPR 700"
    },
    {
      title: "Painting",
      icon: "🎨",
      description: "Professional painting services",
      features: ["Interior", "Exterior", "Wall finish", "Color consultation"],
      price: "From NPR 400"
    },
    {
      title: "General Repair",
      icon: "🛠️",
      description: "All general home repairs and maintenance",
      features: ["Door locks", "Window repair", "Tile fixing", "General maintenance"],
      price: "From NPR 450"
    },
  ];

  return (
    <div className="pt-20 min-h-screen bg-gray-50 py-12">
      {/* Hero Section with Image */}
      <div
        className="
          bg-cover 
          bg-center 
          h-80 
          w-full
          mb-12
          flex 
          flex-col 
          justify-center 
          items-center 
          text-center
          px-4
          rounded-lg
          shadow-lg
          mx-auto max-w-6xl
        "
        style={{ backgroundImage: `url(${businessImg})` }}
      >
        <h1 className="text-4xl md:text-5xl font-extrabold text-white mb-2 drop-shadow-lg">Our Services</h1>
        <p className="text-xl font-semibold text-white drop-shadow-md">Professional services for all your home needs</p>
      </div>

      <div className="container mx-auto max-w-6xl px-4">
        <h1 className="text-4xl font-bold text-blue-700 mb-2">Our Services</h1>
        <p className="text-gray-600 mb-12">Browse and book all our available services</p>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {allServices.map((service, index) => (
            <div
              key={index}
              className="bg-white rounded-lg shadow-lg overflow-hidden hover:shadow-2xl transition hover:scale-105 duration-300"
            >
              <div
                className="h-48 bg-cover bg-center relative"
                style={{ backgroundImage: `url(${serviceImages[service.title] || wallImg})` }}
              >
                <div className="absolute inset-0 bg-black bg-opacity-40 flex items-center justify-center">
                  <div className="text-6xl">{service.icon}</div>
                </div>
              </div>
              <div className="bg-blue-50 p-4 text-center">
                <h2 className="text-2xl font-bold text-blue-700">{service.title}</h2>
              </div>

              <div className="p-6">
                <p className="text-gray-600 mb-4">{service.description}</p>
                
                <div className="mb-4">
                  <h4 className="font-semibold text-gray-800 mb-2">Features:</h4>
                  <ul className="text-sm text-gray-600 space-y-1">
                    {service.features.map((feature, i) => (
                      <li key={i}>✓ {feature}</li>
                    ))}
                  </ul>
                </div>

                <p className="font-bold text-blue-600 mb-4">{service.price}</p>

                <button
                  onClick={() => onServiceClick({ title: service.title, icon: service.icon })}
                  className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition font-semibold"
                >
                  Book Now
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Services;
