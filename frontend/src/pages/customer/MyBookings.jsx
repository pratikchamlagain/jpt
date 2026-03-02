import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { customerAPI } from '../../services/api';
import { toast } from 'react-hot-toast';
import {
  MapPin, Calendar, Clock, Phone, User,
  MessageCircle, XCircle, RefreshCw, AlertCircle
} from 'lucide-react';

const statusConfig = {
  pending: {
    label: 'Pending',
    bg: 'bg-yellow-100',
    text: 'text-yellow-800',
    border: 'border-yellow-200',
    dot: 'bg-yellow-500',
  },
  accepted: {
    label: 'Accepted',
    bg: 'bg-blue-100',
    text: 'text-blue-800',
    border: 'border-blue-200',
    dot: 'bg-blue-500',
  },
  'in-progress': {
    label: 'In Progress',
    bg: 'bg-purple-100',
    text: 'text-purple-800',
    border: 'border-purple-200',
    dot: 'bg-purple-500',
  },
  completed: {
    label: 'Completed',
    bg: 'bg-green-100',
    text: 'text-green-800',
    border: 'border-green-200',
    dot: 'bg-green-500',
  },
  cancelled: {
    label: 'Cancelled',
    bg: 'bg-red-100',
    text: 'text-red-800',
    border: 'border-red-200',
    dot: 'bg-red-500',
  },
};

const StatusBadge = ({ status }) => {
  const config = statusConfig[status] || statusConfig.pending;
  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-semibold border ${config.bg} ${config.text} ${config.border}`}>
      <span className={`w-2 h-2 rounded-full ${config.dot}`}></span>
      {config.label}
    </span>
  );
};

const formatDate = (dateStr) => {
  if (!dateStr) return 'N/A';
  return new Date(dateStr).toLocaleDateString('en-US', {
    weekday: 'short', year: 'numeric', month: 'short', day: 'numeric',
  });
};

const formatTime = (timeStr) => {
  if (!timeStr) return 'N/A';
  try {
    return new Date(`2000-01-01T${timeStr}`).toLocaleTimeString('en-US', {
      hour: 'numeric', minute: '2-digit', hour12: true,
    });
  } catch {
    return timeStr;
  }
};

// Progress Steps
const ProgressBar = ({ status }) => {
  const steps = ['pending', 'accepted', 'in-progress', 'completed'];
  const currentIndex = steps.indexOf(status);
  const isCancelled = status === 'cancelled';

  if (isCancelled) {
    return (
      <div className="flex items-center gap-2 mt-3">
        <XCircle size={16} className="text-red-500" />
        <span className="text-red-500 text-sm font-medium">Booking Cancelled</span>
      </div>
    );
  }

  return (
    <div className="mt-4">
      <div className="flex items-center gap-0">
        {steps.map((step, index) => (
          <div key={step} className="flex items-center flex-1 last:flex-none">
            <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${
              index <= currentIndex
                ? 'bg-blue-600 text-white'
                : 'bg-gray-200 text-gray-500'
            }`}>
              {index < currentIndex ? '✓' : index + 1}
            </div>
            {index < steps.length - 1 && (
              <div className={`flex-1 h-1 mx-1 ${
                index < currentIndex ? 'bg-blue-600' : 'bg-gray-200'
              }`} />
            )}
          </div>
        ))}
      </div>
      <div className="flex justify-between mt-1">
        {steps.map((step) => (
          <span key={step} className="text-xs text-gray-500 capitalize">
            {step.replace('-', ' ')}
          </span>
        ))}
      </div>
    </div>
  );
};

const MyBookings = () => {
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancellingId, setCancellingId] = useState(null);

  // Check auth on mount
  useEffect(() => {
    const token = localStorage.getItem('token');
    const user = JSON.parse(localStorage.getItem('user') || 'null');

    if (!token || !user || user.role !== 'customer') {
      navigate('/login');
      return;
    }

    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await customerAPI.getMyBookings();
      if (response.data.success) {
        setBookings(response.data.data || []);
      }
    } catch (err) {
      console.error('Error fetching bookings:', err);
      setError('Failed to load your bookings. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (bookingId) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return;

    setCancellingId(bookingId);
    try {
      const response = await customerAPI.cancelBooking(bookingId);
      if (response.data.success) {
        toast.success('Booking cancelled successfully.');
        // Update local state
        setBookings((prev) =>
          prev.map((b) =>
            b.id === bookingId ? { ...b, status: 'cancelled' } : b
          )
        );
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to cancel booking.');
    } finally {
      setCancellingId(null);
    }
  };

  const canCancel = (status) => status === 'pending' || status === 'accepted';

  // Show technician details only after accepted
  const showTechnicianDetails = (status) =>
    status === 'accepted' || status === 'in-progress' || status === 'completed';

  return (
    <div className="pt-20 min-h-screen bg-gray-50 py-12">
      <div className="container mx-auto max-w-4xl px-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold text-blue-700">My Bookings</h1>
            <p className="text-gray-500 mt-1">Track and manage your service requests</p>
          </div>
          <button
            onClick={fetchBookings}
            disabled={loading}
            className="flex items-center gap-2 text-blue-600 hover:text-blue-800 font-semibold transition"
          >
            <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>

        {/* Loading */}
        {loading && (
          <div className="flex justify-center items-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center gap-3 mb-6">
            <AlertCircle size={20} className="text-red-500" />
            <p className="text-red-600">{error}</p>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && bookings.length === 0 && (
          <div className="bg-white rounded-2xl shadow p-16 text-center">
            <div className="text-6xl mb-4">📋</div>
            <h2 className="text-2xl font-bold text-gray-700 mb-2">No Bookings Yet</h2>
            <p className="text-gray-500 mb-6">
              You haven't booked any services yet. Browse our services to get started.
            </p>
            <button
              onClick={() => navigate('/services')}
              className="bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 transition font-semibold"
            >
              Browse Services
            </button>
          </div>
        )}

        {/* Bookings List */}
        {!loading && bookings.length > 0 && (
          <div className="space-y-6">
            {bookings.map((booking) => (
              <div
                key={booking.id}
                className="bg-white rounded-2xl shadow-md overflow-hidden hover:shadow-lg transition"
              >
                {/* Card Header */}
                <div className="bg-blue-50 px-6 py-4 flex items-center justify-between border-b border-blue-100">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{booking.service?.icon || '🔧'}</span>
                    <div>
                      <h3 className="text-xl font-bold text-blue-700">
                        {booking.service?.name || 'Service'}
                      </h3>
                      <p className="text-gray-500 text-sm">Booking #{booking.id}</p>
                    </div>
                  </div>
                  <StatusBadge status={booking.status} />
                </div>

                {/* Card Body */}
                <div className="p-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    {/* Date */}
                    <div className="flex items-center gap-2 text-gray-700">
                      <Calendar size={16} className="text-blue-500 flex-shrink-0" />
                      <span className="text-sm">
                        <strong>Date:</strong> {formatDate(booking.booking_date)}
                      </span>
                    </div>

                    {/* Time */}
                    <div className="flex items-center gap-2 text-gray-700">
                      <Clock size={16} className="text-blue-500 flex-shrink-0" />
                      <span className="text-sm">
                        <strong>Time:</strong> {formatTime(booking.booking_time)}
                      </span>
                    </div>

                    {/* Location */}
                    <div className="flex items-center gap-2 text-gray-700">
                      <MapPin size={16} className="text-blue-500 flex-shrink-0" />
                      <span className="text-sm">
                        <strong>Location:</strong> {booking.location}
                      </span>
                    </div>

                    {/* Amount */}
                    {booking.total_amount && (
                      <div className="flex items-center gap-2 text-gray-700">
                        <span className="text-blue-500 font-bold text-sm flex-shrink-0">रू</span>
                        <span className="text-sm">
                          <strong>Amount:</strong> NPR {Number(booking.total_amount).toLocaleString()}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Description */}
                  {booking.description && (
                    <div className="bg-gray-50 rounded-lg p-3 mb-4">
                      <p className="text-gray-600 text-sm">
                        <strong>Description:</strong> {booking.description}
                      </p>
                    </div>
                  )}

                  {/* Technician Details - only shown after accepted */}
                  {showTechnicianDetails(booking.status) && booking.technician ? (
                    <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 mb-4">
                      <h4 className="text-blue-700 font-bold text-sm mb-3 flex items-center gap-2">
                        <User size={16} />
                        Your Technician
                      </h4>
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold text-lg flex-shrink-0">
                          {booking.technician.name?.charAt(0).toUpperCase()}
                        </div>
                        <div className="flex-1">
                          <p className="font-bold text-gray-800">{booking.technician.name}</p>
                          {booking.technician.phone && (
                            <p className="text-gray-600 text-sm flex items-center gap-1 mt-1">
                              <Phone size={13} />
                              {booking.technician.phone}
                            </p>
                          )}
                          {booking.technician.rating && (
                            <p className="text-yellow-500 text-sm mt-1">
                              ★ {booking.technician.rating} rating
                            </p>
                          )}
                        </div>
                        {/* Message Button - Phase 2 with real-time chat */}
                        <button
                          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition text-sm font-semibold"
                          onClick={() => toast('Messaging feature coming soon!', { icon: '💬' })}
                        >
                          <MessageCircle size={16} />
                          Message
                        </button>
                      </div>
                    </div>
                  ) : booking.status === 'pending' ? (
                    <div className="bg-yellow-50 border border-yellow-100 rounded-xl p-4 mb-4">
                      <p className="text-yellow-700 text-sm flex items-center gap-2">
                        <Clock size={15} />
                        Waiting for a technician to be assigned. We'll notify you once confirmed.
                      </p>
                    </div>
                  ) : null}

                  {/* Progress Bar */}
                  <ProgressBar status={booking.status} />

                  {/* Actions */}
                  {canCancel(booking.status) && (
                    <div className="mt-4 pt-4 border-t border-gray-100">
                      <button
                        onClick={() => handleCancel(booking.id)}
                        disabled={cancellingId === booking.id}
                        className="flex items-center gap-2 bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 px-4 py-2 rounded-lg transition font-semibold text-sm disabled:opacity-50"
                      >
                        <XCircle size={16} />
                        {cancellingId === booking.id ? 'Cancelling...' : 'Cancel Booking'}
                      </button>
                    </div>
                  )}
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