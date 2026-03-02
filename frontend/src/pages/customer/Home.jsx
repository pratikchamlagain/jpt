import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { customerAPI } from '../../services/api';
import carpenterImg from '../../assets/carpenter.jpeg';
import businessImg from '../../assets/business.jpeg';
import familyImg from '../../assets/fimaly.jpeg';

const Home = ({ onServiceClick }) => {
  const navigate = useNavigate();
  const [services, setServices] = useState([]);
  const [loadingServices, setLoadingServices] = useState(true);

  useEffect(() => {
    const fetchServices = async () => {
      try {
        const response = await customerAPI.getServices();
        if (response.data.success) {
          setServices(response.data.data || []);
        }
      } catch (err) {
        console.error('Failed to fetch services:', err);
      } finally {
        setLoadingServices(false);
      }
    };
    fetchServices();
  }, []);

  const handleBookNow = (service) => {
    const token = localStorage.getItem('token');
    const user = JSON.parse(localStorage.getItem('user') || 'null');

    if (!token || !user || user.role !== 'customer') {
      navigate('/login');
      return;
    }

    onServiceClick({
      id: service.id,
      name: service.name,
      icon: service.icon,
      base_price: service.base_price,
      description: service.description,
    });
  };

  return (
    <div className="pt-20">
      {/* Hero Section */}
      <div
        className="bg-cover bg-center h-96 w-full flex flex-col justify-center items-center text-center px-4"
        style={{ backgroundImage: `url(${carpenterImg})` }}
      >
        <div className="bg-black/40 px-8 py-6 rounded-2xl">
          <h1 className="text-5xl md:text-6xl font-extrabold text-white mb-4 leading-tight drop-shadow-lg">
            Your Trusted Home <br className="hidden sm:inline" /> Service Expert
          </h1>
          <p className="text-xl font-bold text-white drop-shadow-md mb-6">
            Professional technicians ready to fix your problems
          </p>
          <button
            onClick={() => navigate('/services')}
            className="bg-blue-600 text-white px-8 py-3 rounded-full font-bold text-lg hover:bg-blue-700 transition shadow-lg"
          >
            View All Services
          </button>
        </div>
      </div>

      {/* Services Section */}
      <div className="w-full bg-[#F4E1CC] py-16 flex flex-col items-center">
        <h2 className="text-4xl font-semibold text-blue-700 mb-2">Our Services</h2>
        <p className="text-gray-600 mb-10">Book professional help right at your doorstep</p>

        {loadingServices ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 w-[90%] max-w-6xl">
            {services.map((service) => (
              <div
                key={service.id}
                className="bg-white rounded-3xl shadow-lg p-10 flex flex-col items-center text-center hover:scale-105 transition-transform cursor-pointer hover:shadow-2xl hover:bg-blue-50"
              >
                <div className="text-6xl mb-6">{service.icon || '🔧'}</div>
                <h3 className="text-2xl font-semibold text-blue-700 mb-2">{service.name}</h3>
                <p className="text-gray-500 mb-2 text-sm">{service.description}</p>
                <p className="text-blue-600 font-bold mb-4">
                  From NPR {service.base_price?.toLocaleString()}
                </p>
                <button
                  onClick={() => handleBookNow(service)}
                  className="mt-2 bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition font-semibold"
                >
                  Book Now
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* About Section */}
      <div className="w-full bg-white py-20 flex flex-col items-center">
        <h2 className="text-4xl font-semibold text-blue-700 mb-10">About Fixly</h2>
        <div className="w-[90%] max-w-6xl grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          <div
            className="rounded-3xl shadow-lg h-80 bg-cover bg-center"
            style={{ backgroundImage: `url(${businessImg})` }}
          />
          <div className="bg-[#F4E1CC] rounded-3xl p-10 shadow-lg">
            <p className="text-black text-lg leading-relaxed mb-6">
              Fixly is Nepal's premier home service platform, connecting you with
              verified and trained professionals. We ensure quality service with
              free redo guarantee and secure payment options.
            </p>
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white p-4 rounded-lg shadow text-center">
                <p className="text-2xl font-bold text-blue-600">1000+</p>
                <p className="text-gray-600 text-sm">Services Done</p>
              </div>
              <div className="bg-white p-4 rounded-lg shadow text-center">
                <p className="text-2xl font-bold text-blue-600">500+</p>
                <p className="text-gray-600 text-sm">Verified Staff</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Why Choose Section */}
      <div className="w-full bg-gray-100 py-16 flex flex-col items-center">
        <h2 className="text-4xl font-semibold text-blue-700 mb-10">Why Choose Fixly?</h2>
        <div className="w-[90%] max-w-6xl grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          <div className="bg-white rounded-3xl p-10 shadow-lg">
            <ul className="space-y-4">
              {[
                '24/7 Emergency Services',
                'Verified & Trained Professionals',
                'Free Re-do Guarantee',
                'Transparent Pricing',
                'Secure Payment Options',
              ].map((item) => (
                <li key={item} className="flex items-center text-lg">
                  <span className="text-green-500 text-2xl mr-4">✓</span>
                  <span className="text-gray-800">{item}</span>
                </li>
              ))}
            </ul>
          </div>
          <div
            className="rounded-3xl shadow-lg h-80 bg-cover bg-center"
            style={{ backgroundImage: `url(${familyImg})` }}
          />
        </div>
      </div>

      {/* CTA Section */}
      <div className="w-full bg-blue-600 py-16 px-4 text-center">
        <h2 className="text-4xl font-bold text-white mb-4">Need Help Right Now?</h2>
        <p className="text-blue-100 text-lg mb-8">
          Book a service in minutes. Our technicians are ready to help.
        </p>
        <div className="flex justify-center gap-4 flex-wrap">
          <button
            onClick={() => navigate('/services')}
            className="bg-white text-blue-600 px-8 py-3 rounded-full font-bold text-lg hover:bg-gray-100 transition shadow-lg"
          >
            Book a Service
          </button>
          <button
            onClick={() => navigate('/contact')}
            className="border-2 border-white text-white px-8 py-3 rounded-full font-bold text-lg hover:bg-white/10 transition"
          >
            Contact Us
          </button>
        </div>
      </div>
    </div>
  );
};

export default Home;