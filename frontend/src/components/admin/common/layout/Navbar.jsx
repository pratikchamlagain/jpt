import { useState, useEffect, useRef } from 'react';
import { User, LogOut, Settings } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import NotificationsDropdown from '../NotificationsDropdown';
import { getImageUrl } from '../../../../utils/imageHelper';

const Navbar = () => {
  const navigate = useNavigate();
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const dropdownRef = useRef(null);

  const adminData = JSON.parse(localStorage.getItem('user') || '{}');
  const adminName = adminData.name || 'Admin User';
  const adminPhoto = adminData.profile_image || null;

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.dispatchEvent(new Event('auth-changed'));
    window.location.replace('/');
  };

  const getCurrentDate = () => {
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    return new Date().toLocaleDateString('en-US', options);
  };

  // Auto-close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowProfileDropdown(false);
      }
    };

    if (showProfileDropdown) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showProfileDropdown]);

  return (
    <div className="bg-white/5 backdrop-blur-lg border-b border-white/10 px-6 py-4 sticky top-0 z-[100]">
      <div className="flex items-center justify-between">
        {/* Welcome Section */}
        <div>
          <h2 className="text-white text-lg font-semibold">Welcome, {adminName}</h2>
          <p className="text-white/50 text-sm">{getCurrentDate()}</p>
        </div>

        {/* Right Section */}
        <div className="flex items-center gap-4 relative z-[101]">
          {/* Notifications */}
          <NotificationsDropdown />

          {/* Admin Profile */}
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setShowProfileDropdown(!showProfileDropdown)}
              className="flex items-center gap-3 p-2 rounded-lg hover:bg-white/10 transition-colors"
            >
              <span className="text-white text-sm font-medium hidden md:block">{adminName}</span>
              
              {/* Profile Picture */}
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-orange-500 to-pink-500 flex items-center justify-center overflow-hidden">
                {adminPhoto ? (
                  <img 
                    src={getImageUrl(adminPhoto)} 
                    alt={adminName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <User size={20} className="text-white" />
                )}
              </div>
            </button>

            {/* Profile Dropdown */}
            {showProfileDropdown && (
              <div className="absolute right-0 mt-2 w-56 bg-purple-900/95 backdrop-blur-lg border border-white/10 rounded-lg shadow-2xl z-[9999]">
                <div className="p-2">
                  <button
                    onClick={() => {
                      setShowProfileDropdown(false);
                      navigate('/admin/settings');
                    }}
                    className="w-full flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-white/10 transition-colors text-white"
                  >
                    <Settings size={18} />
                    <span>Settings</span>
                  </button>

                  <div className="border-t border-white/10 my-2" />

                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-red-500/20 transition-colors text-red-400"
                  >
                    <LogOut size={18} />
                    <span>Logout</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Navbar;