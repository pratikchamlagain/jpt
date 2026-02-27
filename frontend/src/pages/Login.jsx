import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { authAPI } from '../services/api';

const getRoleHome = (role) => {
  if (role === 'admin') return '/admin/dashboard';
  if (role === 'technician') return '/technician/dashboard';
  return '/my-bookings';
};

const Login = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;
    setError('');
    setLoading(true);

    try {
      const response = await authAPI.login(formData);
      
      if (response.data.success) {
        const { user, token } = response.data.data;

        // Save to localStorage
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(user));

        toast.success(`Welcome back, ${user?.name || 'User'}!`, { duration: 2500 });

        if (user.first_login) {
          navigate('/reset-password', { replace: true });
          return;
        }

        navigate(getRoleHome(user.role), { replace: true });
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-fixly flex items-center justify-center p-4">
      <div className="glass-card w-full max-w-md p-8 space-y-6">
        {/* Logo */}
        <div className="text-center">
          <div className="flex items-center justify-center gap-2 mb-2">
            <span className="text-orange-500 text-3xl">🔧</span>
            <h1 className="text-3xl font-bold text-white">Fixly</h1>
          </div>
          <h2 className="text-2xl font-semibold text-white mt-6">Login</h2>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-500/20 border border-red-500/50 rounded-lg p-3 text-red-200 text-sm">
            {error}
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Email Field */}
          <div>
            <label className="block text-white/70 text-sm mb-2">Email</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="your@email.com"
              className="input-field text-white caret-white"
              autoComplete="email"
              required
            />
          </div>

          {/* Password Field */}
          <div>
            <label className="block text-white/70 text-sm mb-2">Password</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="••••••••"
              className="input-field text-white caret-white"
              autoComplete="current-password"
              required
            />
          </div>

          {/* Login Button */}
          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        {/* Links */}
        <div className="space-y-2 text-center text-sm">
          <div className="border-t border-white/10 pt-4 space-y-2">
            <button
              type="button"
              onClick={() => navigate('/forgot-password')}
              className="text-white/70 hover:text-white block w-full"
            >
              Forgot password?
            </button>
            <button className="text-white/70 hover:text-white block w-full">
              Technician Login →
            </button>
            <button className="text-white/70 hover:text-white block w-full">
              Admin Login →
            </button>
          </div>

          <button 
            onClick={() => navigate('/')}
            className="text-white/70 hover:text-white block w-full pt-2"
          >
            ← Back to Home
          </button>
        </div>
      </div>
    </div>
  );
};

export default Login; 