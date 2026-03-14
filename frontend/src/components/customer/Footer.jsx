import React from 'react';
import BrandLogo from '../common/BrandLogo';

const Footer = () => {
  return (
    <footer className="bg-gray-900 text-white py-16">
      <div className="container mx-auto px-4">
        
        {/* Main Footer Content */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
          
          {/* Brand */}
          <div>
            <div className="mb-4 inline-flex items-center gap-2">
              <BrandLogo imageClassName="w-10 h-10" textClassName="text-3xl font-bold text-amber-400" />
            </div>
            <p className="text-gray-400">
              Nepal's trusted home service platform connecting you with verified professionals.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-xl font-semibold mb-6">Quick Links</h4>
            <ul className="space-y-3">
              <li><a href="#" className="text-gray-400 hover:text-amber-400 transition">Home</a></li>
              <li><a href="#" className="text-gray-400 hover:text-amber-400 transition">Services</a></li>
              <li><a href="#" className="text-gray-400 hover:text-amber-400 transition">About Us</a></li>
              <li><a href="#" className="text-gray-400 hover:text-amber-400 transition">Contact</a></li>
            </ul>
          </div>

          {/* Services */}
          <div>
            <h4 className="text-xl font-semibold mb-6">Services</h4>
            <ul className="space-y-3">
              <li><a href="#" className="text-gray-400 hover:text-amber-400 transition">Plumbing</a></li>
              <li><a href="#" className="text-gray-400 hover:text-amber-400 transition">Electrical</a></li>
              <li><a href="#" className="text-gray-400 hover:text-amber-400 transition">Carpentry</a></li>
              <li><a href="#" className="text-gray-400 hover:text-amber-400 transition">AC Repair</a></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-xl font-semibold mb-6">Contact Us</h4>
            <ul className="space-y-3">
              <li className="text-gray-400">📧 info@fixly.com</li>
              <li className="text-gray-400">📞 +977 1 4567890</li>
              <li className="text-gray-400">📍 Kathmandu, Nepal</li>
              <li className="text-gray-400">🕐 24/7 Available</li>
            </ul>
          </div>

        </div>

        {/* Divider */}
        <hr className="border-gray-700 mb-8" />

        {/* Bottom Footer */}
        <div className="flex flex-col md:flex-row justify-between items-center">
          <p className="text-gray-400 text-sm">
            &copy; 2026 Fixly. All rights reserved.
          </p>
          <div className="flex gap-6 mt-6 md:mt-0">
            <a href="#" className="text-gray-400 hover:text-amber-400 transition">Privacy Policy</a>
            <a href="#" className="text-gray-400 hover:text-amber-400 transition">Terms of Service</a>
            <a href="#" className="text-gray-400 hover:text-amber-400 transition">Follow Us</a>
          </div>
        </div>

      </div>
    </footer>
  );
};

export default Footer;
