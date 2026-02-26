import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const Navbar = ({ isLoggedIn }) => {
  const location = useLocation();

  const isActive = (path) => {
    return location.pathname === path ? 'text-blue-600 font-bold' : 'text-gray-700 hover:text-blue-600';
  };

  return (
    <nav className="bg-amber-100 shadow-lg fixed w-full top-0 left-0 z-50">
      <div className="container mx-auto px-4 py-4 flex justify-between items-center">
        
        {/* Logo */}
        <Link to="/" className="text-3xl font-bold text-black hover:text-blue-600 transition">
          Fixly
        </Link>

        {/* Navigation Links */}
        <div className="flex items-center gap-8">
          <Link to="/home" className={`transition ${isActive('/home')}`}>Home</Link>
          <Link to="/services" className={`transition ${isActive('/services')}`}>Services</Link>
          <Link to="/bookings" className={`transition ${isActive('/bookings')}`}>My Bookings</Link>
          <Link to="/contact" className={`transition ${isActive('/contact')}`}>Contact</Link>
        </div>

        {/* Auth Button */}
        <Link 
          to="/auth"
          className="bg-blue-600 text-white px-6 py-2 rounded-full hover:bg-blue-700 transition font-semibold"
        >
          {isLoggedIn ? 'Logout' : 'Login'}
        </Link>

      </div>
    </nav>
  );
};

export default Navbar;
