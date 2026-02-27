import React, { useState, useEffect } from 'react';

const MyBookings = () => {
  const [bookings, setBookings] = useState([]);

  useEffect(() => {
    const savedBookings = JSON.parse(localStorage.getItem('bookings')) || [];
    setBookings(savedBookings);
  }, []);

  const removeBookingLocally = (idOrIndex) => {
    const updated = bookings.filter((b, i) => {
      // allow passing either an _id or index
      if (typeof idOrIndex === 'number') return i !== idOrIndex;
      return b._id !== idOrIndex;
    });
    setBookings(updated);
    localStorage.setItem('bookings', JSON.stringify(updated));
  };

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5002';

  const handleCancel = async (booking, index) => {
    // If booking exists in backend, delete there first and only remove locally on success
    if (booking._id) {
      try {
        const res = await fetch(`${API_URL}/api/bookings/${booking._id}`, {
          method: 'DELETE',
        });
        if (!res.ok) {
          const txt = await res.text();
          console.error('Backend delete failed:', res.status, txt);
          alert('Failed to cancel booking on server. Please try again.');
          return;
        }
      } catch (err) {
        console.error('Error deleting booking from backend:', err);
        alert('Failed to cancel booking due to network/server error. Please try again.');
        return;
      }
    }

    // Remove from UI/localStorage (either had no _id or backend delete succeeded)
    removeBookingLocally(booking._id || index);
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'accepted': return 'bg-blue-100 text-blue-800';
      case 'completed': return 'bg-green-100 text-green-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="pt-20 min-h-screen bg-gray-50 py-12">
      <div className="container mx-auto max-w-6xl px-4">
        <h1 className="text-4xl font-bold text-blue-700 mb-10">My Bookings</h1>

        {bookings.length === 0 ? (
          <div className="bg-white rounded-lg shadow-lg p-12 text-center">
            <p className="text-2xl text-gray-500 mb-6">No bookings yet!</p>
            <p className="text-gray-400">Book a service to see it here</p>
          </div>
        ) : (
          <div className="grid gap-6">
            {bookings.map((booking, index) => (
              <div key={booking._id || index} className="bg-white rounded-lg shadow-lg p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  
                  <div>
                    <h3 className="text-2xl font-bold text-blue-700 mb-4">{booking.service}</h3>
                    <div className="space-y-2">
                      <p><strong>Name:</strong> {booking.name}</p>
                      <p><strong>Email:</strong> {booking.email}</p>
                      <p><strong>Phone:</strong> {booking.phone}</p>
                      <p><strong>Address:</strong> {booking.address}</p>
                    </div>
                  </div>

                  <div>
                    <div className="space-y-3">
                      <div>
                        <p><strong>Date:</strong> {booking.date}</p>
                        <p><strong>Description:</strong> {booking.description}</p>
                        {booking.photos && booking.photos.length > 0 && (
                          <div className="mt-3">
                            <p><strong>Photos:</strong></p>
                            <div className="flex flex-wrap gap-2 mt-2">
                              {booking.photos.map((photo, photoIndex) => (
                                <img
                                  key={photoIndex}
                                  src={`${API_URL}${photo}`}
                                  alt={`Repair photo ${photoIndex + 1}`}
                                  className="w-20 h-20 object-cover rounded-lg border"
                                />
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                      <div className="flex items-center gap-3">
                        <span className={`px-4 py-2 rounded-full font-semibold ${getStatusColor(booking.status || 'pending')}`}>
                          {booking.status || 'Pending'}
                        </span>
                      </div>
                    </div>
                  </div>

                </div>
                <div className="mt-4 pt-4 border-t border-gray-200">
                  <p className="text-sm text-gray-500">Booked on: {new Date().toLocaleDateString()}</p>
                  <div className="mt-3 flex gap-3">
                    <button
                      onClick={() => handleCancel(booking, index)}
                      className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition"
                    >
                      Cancel Booking
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyBookings;
