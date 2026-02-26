import React, { useState, useRef } from 'react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5002';

const BookingModal = ({ isOpen, service, onClose, onSubmit }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    date: '',
    description: '',
  });
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const touchStartX = useRef(null);
  const touchStartY = useRef(null);

  const steps = [
    { title: 'Personal Info', fields: ['name', 'email', 'phone'] },
    { title: 'Service Details', fields: ['address', 'date', 'description'] },
    { title: 'Photos', fields: ['photos'] },
    { title: 'Confirm & Book', fields: [] }
  ];

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e) => {
    if (!touchStartX.current || !touchStartY.current) return;

    const touchEndX = e.changedTouches[0].clientX;
    const touchEndY = e.changedTouches[0].clientY;
    const deltaX = touchStartX.current - touchEndX;
    const deltaY = touchStartY.current - touchEndY;

    // Only handle horizontal swipes (ignore vertical scrolls)
    if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > 50) {
      if (deltaX > 0 && currentStep < steps.length - 1) {
        // Swipe left - next step
        nextStep();
      } else if (deltaX < 0 && currentStep > 0) {
        // Swipe right - previous step
        prevStep();
      }
    }

    touchStartX.current = null;
    touchStartY.current = null;
  };

  const nextStep = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
      setError('');
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
      setError('');
    }
  };

  const validateCurrentStep = () => {
    const currentStepFields = steps[currentStep].fields;
    
    if (currentStep === 0) {
      return formData.name && formData.email && formData.phone;
    } else if (currentStep === 1) {
      return formData.address && formData.date;
    }
    return true;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    setError('');
  };

  const handlePhotoChange = (e) => {
    const files = Array.from(e.target.files);
    setPhotos(files);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (currentStep < steps.length - 1) {
      nextStep();
      return;
    }

    // Final submission
    setLoading(true);
    setError('');
    
    try {
      const formDataToSend = new FormData();
      
      // Add form fields
      Object.keys(formData).forEach(key => {
        formDataToSend.append(key, formData[key]);
      });
      
      // Add service
      formDataToSend.append('service', service?.title);
      
      // Add photos
      photos.forEach((photo, index) => {
        formDataToSend.append('photos', photo);
      });

      // Send to backend API
      const response = await fetch(`${API_URL}/api/bookings`, {
        method: 'POST',
        body: formDataToSend,
      });

      if (!response.ok) {
        throw new Error('Failed to create booking');
      }

      const result = await response.json();

      // Use booking returned from backend (contains _id) when available
      const savedBooking = (result && result.booking) ? result.booking : { ...formData, service: service?.title, photos: photos.map(() => ''), status: 'pending' };

      // Also save to localStorage for offline access
      const existingBookings = JSON.parse(localStorage.getItem('bookings')) || [];
      existingBookings.push(savedBooking);
      localStorage.setItem('bookings', JSON.stringify(existingBookings));

      onSubmit(savedBooking);
      resetForm();
    } catch (err) {
      console.error('Booking error:', err);
      setError(err.message || 'Failed to create booking. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setCurrentStep(0);
    setFormData({
      name: '',
      email: '',
      phone: '',
      address: '',
      date: '',
      description: '',
    });
    setPhotos([]);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8">
        
        {/* Header with Progress */}
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-3xl font-bold text-blue-700">{steps[currentStep].title}</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-red-500 text-3xl font-bold"
          >
            ✕
          </button>
        </div>

        {/* Progress Indicator */}
        <div className="mb-6">
          <div className="flex justify-between mb-2">
            {steps.map((step, index) => (
              <div
                key={index}
                className={`flex-1 h-2 rounded-full mx-1 ${
                  index <= currentStep ? 'bg-blue-600' : 'bg-gray-300'
                }`}
              />
            ))}
          </div>
          <p className="text-center text-sm text-gray-600">
            Step {currentStep + 1} of {steps.length}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* Step Content */}
          <div 
            className="min-h-[300px]"
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            {currentStep === 0 && (
              <>
                <div>
                  <label className="block text-gray-700 font-semibold mb-2">Full Name</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                    placeholder="Your Name"
                  />
                </div>

                <div>
                  <label className="block text-gray-700 font-semibold mb-2">Email</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                    placeholder="your@email.com"
                  />
                </div>

                <div>
                  <label className="block text-gray-700 font-semibold mb-2">Phone</label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                    placeholder="+977 98..."
                  />
                </div>
              </>
            )}

            {currentStep === 1 && (
              <>
                <div>
                  <label className="block text-gray-700 font-semibold mb-2">Address</label>
                  <input
                    type="text"
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                    placeholder="Your Address"
                  />
                </div>

                <div>
                  <label className="block text-gray-700 font-semibold mb-2">Date</label>
                  <input
                    type="date"
                    name="date"
                    value={formData.date}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-gray-700 font-semibold mb-2">Description</label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    rows="3"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                    placeholder="Describe your issue..."
                  />
                </div>
              </>
            )}

            {currentStep === 2 && (
              <div>
                <label className="block text-gray-700 font-semibold mb-2">Photos (Optional)</label>
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handlePhotoChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                />
                <p className="text-sm text-gray-500 mt-1">Upload photos of what needs to be repaired (max 5 images, 5MB each)</p>
                {photos.length > 0 && (
                  <p className="text-sm text-green-600 mt-1">{photos.length} photo(s) selected</p>
                )}
              </div>
            )}

            {currentStep === 3 && (
              <div className="text-center space-y-4">
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h3 className="font-bold text-lg mb-2">Confirm Your Booking</h3>
                  <div className="text-left space-y-1 text-sm">
                    <p><strong>Service:</strong> {service?.title}</p>
                    <p><strong>Name:</strong> {formData.name}</p>
                    <p><strong>Email:</strong> {formData.email}</p>
                    <p><strong>Phone:</strong> {formData.phone}</p>
                    <p><strong>Address:</strong> {formData.address}</p>
                    <p><strong>Date:</strong> {formData.date}</p>
                    <p><strong>Description:</strong> {formData.description || 'None'}</p>
                    <p><strong>Photos:</strong> {photos.length} uploaded</p>
                  </div>
                </div>
                <p className="text-gray-600 text-sm">Swipe up or tap "Book Now" to complete your booking</p>
              </div>
            )}
          </div>

          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
              {error}
            </div>
          )}

          {/* Navigation Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 pt-4">
            {currentStep > 0 && (
              <button
                type="button"
                onClick={prevStep}
                disabled={loading}
                className="flex-1 bg-gray-300 text-gray-700 font-bold py-3 px-6 rounded-lg hover:bg-gray-400 transition disabled:bg-gray-200 text-center"
              >
                ← Previous
              </button>
            )}
            
            {currentStep < steps.length - 1 ? (
              <button
                type="submit"
                disabled={!validateCurrentStep()}
                className="flex-1 bg-blue-600 text-white font-bold py-3 px-6 rounded-lg hover:bg-blue-700 transition disabled:bg-blue-400 text-center"
              >
                Next →
              </button>
            ) : (
              <button
                type="submit"
                disabled={loading}
                className="flex-1 bg-green-600 text-white font-bold py-3 px-6 rounded-lg hover:bg-green-700 transition disabled:bg-green-400 text-center"
              >
                {loading ? 'Booking...' : '🎉 Book Now'}
              </button>
            )}
          </div>

          {/* Swipe Hint */}
          <div className="text-center text-sm text-gray-500 mt-2">
            💡 Swipe left/right to navigate between steps
          </div>
        </form>

      </div>
    </div>
  );
};

export default BookingModal;
