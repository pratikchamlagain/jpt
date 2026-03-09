import React from 'react';
import { useNavigate } from 'react-router-dom';

const Landing = () => {
  const navigate = useNavigate();

  const services = [
    { icon: '🔧', title: 'Plumber', desc: 'Fix leaks, pipe installations and drainage issues' },
    { icon: '⚡', title: 'Electrician', desc: 'Wiring, circuit breakers and electrical repairs' },
    { icon: '🔨', title: 'Carpenter', desc: 'Door repairs, furniture fixing and custom woodwork' },
    { icon: '❄️', title: 'AC Repair', desc: 'AC cleaning, gas refill and installation services' },
    { icon: '🎨', title: 'Painter', desc: 'Interior and exterior painting and wall finishing' },
    { icon: '🧹', title: 'Cleaning', desc: 'Deep home cleaning and post-construction cleanup' },
  ];

  const stats = [
    { value: '1000+', label: 'Services Completed' },
    { value: '500+', label: 'Verified Technicians' },
    { value: '50+', label: 'Cities Covered' },
    { value: '4.8★', label: 'Average Rating' },
  ];

  const whyUs = [
    { icon: '🏆', title: 'Quality Assurance', desc: 'All technicians are verified professionals with background checks and training certificates.' },
    { icon: '⚡', title: 'Quick Response', desc: 'Emergency repairs handled within hours. Our team is available 24/7 to get your home back to normal.' },
    { icon: '💰', title: 'Transparent Pricing', desc: 'No hidden fees. See the price before you book and pay only after the job is done.' },
    { icon: '🔄', title: 'Free Re-do Guarantee', desc: 'Not satisfied? We send the technician back at no extra cost until the job is done right.' },
  ];

  return (
    <div className="min-h-screen bg-white">

      {/* ── Hero ── */}
      <section className="bg-gradient-to-br from-blue-600 to-blue-800 text-white py-24 px-4">
        <div className="max-w-5xl mx-auto text-center">
          <div className="inline-block bg-white/10 text-white text-sm font-medium px-4 py-1.5 rounded-full mb-6 border border-white/20">
            🇳🇵 Nepal's #1 Home Service Platform
          </div>
          <h1 className="text-5xl md:text-6xl font-extrabold mb-6 leading-tight">
            Your Home, Our
            <span className="block text-blue-200">Responsibility</span>
          </h1>
          <p className="text-xl text-blue-100 mb-10 max-w-2xl mx-auto leading-relaxed">
            Book trusted, verified professionals for any home repair or maintenance job.
            Fast, affordable, and guaranteed quality — right at your doorstep.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={() => navigate('/register')}
              className="bg-white text-blue-700 font-bold px-8 py-4 rounded-xl hover:bg-blue-50 transition shadow-lg text-lg"
            >
              Get Started — It's Free
            </button>
            <button
              onClick={() => navigate('/login')}
              className="border-2 border-white text-white font-bold px-8 py-4 rounded-xl hover:bg-white/10 transition text-lg"
            >
              Login to Your Account
            </button>
          </div>
        </div>
      </section>

      {/* ── Stats ── */}
      <section className="bg-blue-700 py-10 px-4">
        <div className="max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          {stats.map((s, i) => (
            <div key={i}>
              <p className="text-3xl font-extrabold text-white">{s.value}</p>
              <p className="text-blue-200 text-sm mt-1">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Services ── */}
      <section className="py-20 px-4 bg-gray-50">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-gray-800 mb-3">Our Services</h2>
            <p className="text-gray-500 text-lg">Professional help for every corner of your home</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((s, i) => (
              <div
                key={i}
                className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md hover:border-blue-200 transition-all group"
              >
                <div className="text-4xl mb-4">{s.icon}</div>
                <h3 className="text-xl font-bold text-gray-800 mb-2 group-hover:text-blue-600 transition-colors">
                  {s.title}
                </h3>
                <p className="text-gray-500 text-sm leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
          <div className="text-center mt-10">
            <button
              onClick={() => navigate('/services')}
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-8 py-3 rounded-xl transition shadow"
            >
              Browse All Services & Prices →
            </button>
          </div>
        </div>
      </section>

      {/* ── Why Choose Fixly ── */}
      <section className="py-20 px-4 bg-white">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-gray-800 mb-3">Why Choose Fixly?</h2>
            <p className="text-gray-500 text-lg">We go beyond just fixing things</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {whyUs.map((w, i) => (
              <div key={i} className="flex gap-5 p-6 bg-blue-50 rounded-2xl border border-blue-100">
                <div className="text-4xl flex-shrink-0">{w.icon}</div>
                <div>
                  <h3 className="text-lg font-bold text-gray-800 mb-2">{w.title}</h3>
                  <p className="text-gray-600 text-sm leading-relaxed">{w.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── How It Works ── */}
      <section className="py-20 px-4 bg-gray-50">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-gray-800 mb-3">How It Works</h2>
            <p className="text-gray-500 text-lg">Book a service in 3 simple steps</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { step: '01', icon: '📱', title: 'Create Account', desc: 'Register for free in under a minute with just your name, email and phone.' },
              { step: '02', icon: '🔍', title: 'Choose a Service', desc: 'Browse services, pick your preferred date and time, and describe the problem.' },
              { step: '03', icon: '✅', title: 'Get It Fixed', desc: 'A verified technician arrives at your doorstep and gets the job done.' },
            ].map((h, i) => (
              <div key={i} className="text-center">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-600 text-white text-2xl rounded-2xl mb-4 shadow-lg">
                  {h.icon}
                </div>
                <div className="text-blue-600 font-bold text-sm mb-2">STEP {h.step}</div>
                <h3 className="text-xl font-bold text-gray-800 mb-2">{h.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{h.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="bg-gradient-to-r from-blue-600 to-blue-700 py-20 px-4 text-white text-center">
        <div className="max-w-2xl mx-auto">
          <h2 className="text-4xl font-bold mb-4">Ready to Fix Your Home?</h2>
          <p className="text-blue-100 text-lg mb-8">
            Join thousands of Nepali homeowners who trust Fixly for fast, reliable home services.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={() => navigate('/register')}
              className="bg-white text-blue-700 font-bold px-8 py-4 rounded-xl hover:bg-blue-50 transition shadow-lg"
            >
              Create Free Account
            </button>
            <button
              onClick={() => navigate('/contact')}
              className="border-2 border-white text-white font-bold px-8 py-4 rounded-xl hover:bg-white/10 transition"
            >
              Contact Us
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Landing;