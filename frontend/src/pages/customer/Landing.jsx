import React from 'react';
import { useNavigate } from 'react-router-dom';

const Landing = () => {
  const navigate = useNavigate();

  const services = [
    { title: "Plumber", icon: "🔧", description: "Fix leaks and pipe issues" },
    { title: "Electrician", icon: "⚡", description: "Electrical repairs & installation" },
    { title: "Carpenter", icon: "🔨", description: "Wood work & repairs" },
    { title: "AC Repair", icon: "💨", description: "AC maintenance & repair" },
    { title: "Painter", icon: "🎨", description: "Interior & exterior painting" },
    { title: "General Repair", icon: "🛠️", description: "All general repairs" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Hero Section */}
      <div className="pt-20 pb-16 px-4">
        <div className="max-w-6xl mx-auto text-center">
          <h1 className="text-6xl md:text-7xl font-extrabold text-gray-800 mb-6 leading-tight">
            Welcome to <span className="text-blue-600">Fixly</span>
          </h1>
          <p className="text-2xl md:text-3xl text-gray-600 mb-8 max-w-4xl mx-auto leading-relaxed">
            Your one-stop solution for all home repair and maintenance services.
            We connect you with skilled professionals who deliver quality work at your doorstep.
          </p>
          <p className="text-lg text-gray-500 mb-12 max-w-3xl mx-auto">
            At Fixly, we understand that home repairs can be stressful and time-consuming.
            That's why we've built a platform that makes it easy to find reliable technicians
            for all your home service needs. From plumbing emergencies to electrical installations,
            we've got you covered.
          </p>
        </div>
      </div>

      {/* About Company Section */}
      <div className="bg-white py-16 px-4">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-4xl font-bold text-center text-gray-800 mb-12">Why Choose Fixly?</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center p-6">
              <div className="text-6xl mb-4">🏆</div>
              <h3 className="text-2xl font-semibold text-gray-800 mb-4">Quality Assurance</h3>
              <p className="text-gray-600">
                All our technicians are verified professionals with years of experience.
                We ensure top-quality service for every job.
              </p>
            </div>
            <div className="text-center p-6">
              <div className="text-6xl mb-4">⚡</div>
              <h3 className="text-2xl font-semibold text-gray-800 mb-4">Quick Response</h3>
              <p className="text-gray-600">
                Emergency repairs? No problem. Our team responds quickly to get your
                home back to normal as soon as possible.
              </p>
            </div>
            <div className="text-center p-6">
              <div className="text-6xl mb-4">💰</div>
              <h3 className="text-2xl font-semibold text-gray-800 mb-4">Affordable Pricing</h3>
              <p className="text-gray-600">
                Transparent pricing with no hidden fees. Get the best value for your
                money with our competitive rates.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Services Section */}
      <div className="bg-gray-50 py-16 px-4">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-4xl font-bold text-center text-gray-800 mb-12">Our Services</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {services.map((service, index) => (
              <div
                key={index}
                className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300"
              >
                <div className="text-4xl mb-4">{service.icon}</div>
                <h3 className="text-xl font-semibold text-gray-800 mb-2">{service.title}</h3>
                <p className="text-gray-600">{service.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Call to Action */}
      <div className="bg-blue-600 py-16 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl font-bold text-white mb-6">
            Ready to Get Started?
          </h2>
          <p className="text-xl text-blue-100 mb-8">
            Join thousands of satisfied customers who trust Fixly for their home service needs.
          </p>
          <button
            onClick={() => navigate('/home')}
            className="bg-white text-blue-600 px-8 py-4 rounded-lg font-semibold text-lg hover:bg-gray-100 transition-colors duration-300 shadow-lg"
          >
            Start Your Journey Home
          </button>
        </div>
      </div>
    </div>
  );
};

export default Landing;