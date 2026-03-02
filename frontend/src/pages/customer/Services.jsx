import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { customerAPI } from '../../services/api';
import businessImg from '../../assets/business.jpeg';
import plumberImg from '../../assets/plumber.jpg';
import carpenterImg from '../../assets/carpenter.jpeg';
import wallImg from '../../assets/wall.jpeg';
import familyImg from '../../assets/fimaly.jpeg';

// Map service names to local images as fallback
const serviceImages = {
  'Plumber': plumberImg,
  'Plumbing': plumberImg,
  'Electrician': wallImg,
  'Electrical': wallImg,
  'Carpenter': carpenterImg,
  'Carpentry': carpenterImg,
  'AC Repair': businessImg,
  'Painter': familyImg,
  'Painting': familyImg,
  'Cleaning': wallImg,
};

const getServiceImage = (name) => serviceImages[name] || wallImg;

const Services = ({ onServiceClick }) => {
  const navigate = useNavigate();
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchServices = async () => {
      try {
        const response = await customerAPI.getServices();
        if (response.data.success) {
          setServices(response.data.data || []);
        }
      } catch (err) {
        console.error('Error fetching services:', err);
        setError('Failed to load services. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchServices();
  }, []);

  const handleBookNow = (service) => {
    const token = localStorage.getItem('token');
    const user = JSON.parse(localStorage.getItem('user') || 'null');

    // Must be logged in as customer to book
    if (!token || !user) {
      navigate('/login');
      return;
    }

    if (user.role !== 'customer') {
      navigate('/login');
      return;
    }

    // Pass real service data including id from backend
    onServiceClick({
      id: service.id,
      name: service.name,
      icon: service.icon,
      base_price: service.base_price,
      description: service.description,
    });
  };

  return (
    <div className="pt-20 min-h-screen bg-gray-50 py-12">
      {/* Hero Section */}
      <div
        className="bg-cover bg-center h-80 w-full mb-12 flex flex-col justify-center items-center text-center px-4 rounded-lg shadow-lg mx-auto max-w-6xl"
        style={{ backgroundImage: `url(${businessImg})` }}
      >
        <div className="bg-black/40 absolute inset-0 rounded-lg" style={{ position: 'relative' }}>
          <div className="relative z-10 flex flex-col items-center justify-center h-full">
            <h1 className="text-4xl md:text-5xl font-extrabold text-white mb-2 drop-shadow-lg">
              Our Services
            </h1>
            <p className="text-xl font-semibold text-white drop-shadow-md">
              Professional services for all your home needs
            </p>
          </div>
        </div>
      </div>

      <div className="container mx-auto max-w-6xl px-4">
        <h2 className="text-4xl font-bold text-blue-700 mb-2">Our Services</h2>
        <p className="text-gray-600 mb-12">Browse and book from our available services</p>

        {/* Loading */}
        {loading && (
          <div className="flex justify-center items-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-600 text-center mb-8">
            {error}
          </div>
        )}

        {/* Services Grid */}
        {!loading && !error && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((service) => (
              <div
                key={service.id}
                className="bg-white rounded-lg shadow-lg overflow-hidden hover:shadow-2xl transition hover:scale-105 duration-300"
              >
                {/* Image */}
                <div
                  className="h-48 bg-cover bg-center relative"
                  style={{ backgroundImage: `url(${getServiceImage(service.name)})` }}
                >
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                    <span className="text-5xl">{service.icon || '🔧'}</span>
                  </div>
                </div>

                {/* Title bar */}
                <div className="bg-blue-50 p-4 text-center">
                  <h2 className="text-2xl font-bold text-blue-700">{service.name}</h2>
                </div>

                {/* Details */}
                <div className="p-6">
                  <p className="text-gray-600 mb-4">
                    {service.description || 'Professional service by verified technicians.'}
                  </p>

                  {/* Price */}
                  <p className="font-bold text-blue-600 mb-5 text-lg">
                    From NPR {service.base_price?.toLocaleString() || 'N/A'}
                  </p>

                  {/* Book Button */}
                  <button
                    onClick={() => handleBookNow(service)}
                    className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition font-semibold text-base"
                  >
                    Book Now
                  </button>
                </div>
              </div>
            ))}

            {/* No services */}
            {services.length === 0 && (
              <div className="col-span-3 text-center py-16">
                <p className="text-gray-500 text-lg">No services available at the moment.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Services;