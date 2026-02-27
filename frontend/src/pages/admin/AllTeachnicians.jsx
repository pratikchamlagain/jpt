import { useState, useEffect } from 'react';
import { adminAPI } from '../../services/api';
import { MessageCircle, Search } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const AllTechnicians = () => {
  const navigate = useNavigate();
  const [technicians, setTechnicians] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchTechnicians();
  }, []);

  const fetchTechnicians = async () => {
    try {
      const response = await adminAPI.getAllTechnicians();
      
      if (response.data.success) {
        setTechnicians(response.data.data || []);
      }
    } catch (error) {
      console.error('Error fetching technicians:', error);
    } finally {
      setLoading(false);
    }
  };

  const getServiceTabs = () => {
    const servicesMap = new Map();
    
    technicians.forEach(tech => {
      if (tech.services && Array.isArray(tech.services)) {
        tech.services.forEach(service => {
          if (!servicesMap.has(service.name)) {
            servicesMap.set(service.name, service.icon || '🔧');
          }
        });
      }
    });
    
    return Array.from(servicesMap.entries()).map(([name, icon]) => ({ name, icon }));
  };

  const serviceTabs = getServiceTabs();

  const filterByService = (techs) => {
    if (activeFilter === 'all') return techs;
    
    return techs.filter(tech => 
      tech.services && tech.services.some(service => 
        service.name.toLowerCase() === activeFilter.toLowerCase()
      )
    );
  };

  const filterBySearch = (techs) => {
    if (!searchQuery.trim()) return techs;
    
    const query = searchQuery.toLowerCase();
    return techs.filter(tech => 
      tech.name?.toLowerCase().includes(query) ||
      tech.email?.toLowerCase().includes(query) ||
      tech.phone?.includes(query)
    );
  };

  const filteredTechnicians = filterBySearch(filterByService(technicians));

  const calculateEarnings = (tech) => {
    return (tech.completed_jobs || 0) * 1000;
  };

  const handleContactTechnician = (tech) => {
    navigate('/admin/messages', { 
      state: { 
        openSupportTicket: true,
        technicianId: tech.id,
        technicianName: tech.name 
      } 
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-white text-xl">Loading technicians...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header with Search */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">All Technicians</h1>
          <p className="text-white/70">Manage your service providers</p>
        </div>

        {/* Search Bar */}
        <div className="relative w-80">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-white/50" size={18} />
          <input
            type="text"
            placeholder="Search technicians..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white text-sm placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-orange-500 transition-all"
          />
        </div>
      </div>

      {/* Service Category Tabs */}
      <div className="flex gap-2 border-b border-white/10 pb-4">
        <button
          onClick={() => setActiveFilter('all')}
          className={`px-6 py-2 rounded-t-lg text-sm font-medium transition-all ${
            activeFilter === 'all'
              ? 'bg-orange-500 text-white'
              : 'text-white/70 hover:text-white hover:bg-white/5'
          }`}
        >
          All
        </button>
        {serviceTabs.map((service, index) => (
          <button
            key={index}
            onClick={() => setActiveFilter(service.name)}
            className={`px-6 py-2 rounded-t-lg text-sm font-medium transition-all flex items-center gap-2 ${
              activeFilter === service.name
                ? 'bg-orange-500 text-white'
                : 'text-white/70 hover:text-white hover:bg-white/5'
            }`}
          >
            <span>{service.icon}</span>
            {service.name}
          </button>
        ))}
      </div>

      {/* Technicians Grid */}
      {filteredTechnicians.length === 0 ? (
        <div className="glass-card p-12 text-center">
          <p className="text-white/50 text-lg">
            {searchQuery 
              ? `No technicians found matching "${searchQuery}"` 
              : technicians.length === 0 
              ? 'No technicians found. Create one using "Hire New Technician"' 
              : `No ${activeFilter} technicians found`
            }
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTechnicians.map((tech) => {
            const earnings = calculateEarnings(tech);
            const isActive = tech.is_active && tech.completed_jobs > 0;
            const status = isActive ? 'Active' : 'Available';
            
            return (
              <div key={tech.id} className="glass-card p-6 hover:bg-white/15 transition-all">
                {/* Header with Status Badge */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="text-xl font-semibold text-white mb-2">{tech.name}</h3>
                    
                    {/* Profession Badge */}
                    <div className="flex flex-wrap gap-2 mb-3">
                      {tech.services && tech.services.length > 0 ? (
                        tech.services.map((service) => (
                          <span 
                            key={service.id}
                            className="px-3 py-1 bg-purple-500/20 text-purple-300 text-sm rounded-full font-medium"
                          >
                            {service.name}
                          </span>
                        ))
                      ) : (
                        <span className="text-white/50 text-sm italic">No service assigned</span>
                      )}
                    </div>

                    {/* Status Badge */}
                    <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${
                      isActive 
                        ? 'bg-green-500/20 text-green-400' 
                        : 'bg-blue-500/20 text-blue-400'
                    }`}>
                      {status}
                    </span>
                  </div>

                  {/* Profile Picture */}
                  <div className="w-16 h-16 rounded-full overflow-hidden bg-gradient-to-br from-orange-500 to-pink-500 flex items-center justify-center flex-shrink-0 shadow-lg">
                    {tech.profile_image ? (
                      <img 
                        src={(() => {
                          const path = tech.profile_image;
                          if (path.startsWith('http://') || path.startsWith('https://')) return path;
                          const apiBaseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
                          const backendUrl = apiBaseUrl.replace('/api', '');
                          return `${backendUrl}${path.startsWith('/') ? path : '/' + path}`;
                        })()} 
                        alt={tech.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-white font-bold text-2xl">
                        {tech.name ? tech.name.charAt(0).toUpperCase() : '?'}
                      </span>
                    )}
                  </div>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-2 gap-3 mb-4">
                  <div className="bg-purple-800/30 rounded-lg p-3">
                    <p className="text-white/50 text-xs mb-1">Total Jobs</p>
                    <p className="text-white text-xl font-bold">{tech.total_jobs || 0}</p>
                  </div>
                  <div className="bg-purple-800/30 rounded-lg p-3">
                    <p className="text-white/50 text-xs mb-1">Completed</p>
                    <p className="text-white text-xl font-bold">{tech.completed_jobs || 0}</p>
                  </div>
                </div>

                {/* Contact & Earnings */}
                <div className="space-y-2 mb-4">
                  <p className="text-white/70 text-sm">📞 {tech.phone || 'N/A'}</p>
                  <p className="text-orange-400 text-lg font-bold">
                    NPR {earnings.toLocaleString()}
                  </p>
                </div>

                {/* Contact Button */}
                <button 
                  onClick={() => handleContactTechnician(tech)}
                  className="btn-primary w-full flex items-center justify-center gap-2 text-sm py-2"
                >
                  <MessageCircle size={16} />
                  Contact
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default AllTechnicians;