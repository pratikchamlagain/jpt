import { useState } from 'react';

const initialForm = {
  name: '',
  email: '',
  phone: '',
  address: '',
  date: '',
  description: ''
};

const BookingModal = ({ isOpen, service, onClose, onSubmit }) => {
  const [formData, setFormData] = useState(initialForm);

  if (!isOpen) return null;

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((previous) => ({ ...previous, [name]: value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    onSubmit({
      ...formData,
      service: service?.title || service?.name || 'General Service',
      status: 'pending'
    });
    setFormData(initialForm);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <div className="w-full max-w-xl bg-white rounded-xl shadow-2xl">
        <div className="flex items-center justify-between p-5 border-b">
          <h2 className="text-2xl font-bold text-blue-700">Book {service?.title || service?.name || 'Service'}</h2>
          <button onClick={onClose} className="text-2xl text-gray-500 hover:text-red-500">×</button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input name="name" value={formData.name} onChange={handleChange} required placeholder="Full name" className="w-full px-3 py-2 border rounded-lg" />
            <input type="email" name="email" value={formData.email} onChange={handleChange} required placeholder="Email" className="w-full px-3 py-2 border rounded-lg" />
            <input name="phone" value={formData.phone} onChange={handleChange} required placeholder="Phone" className="w-full px-3 py-2 border rounded-lg" />
            <input type="date" name="date" value={formData.date} onChange={handleChange} required className="w-full px-3 py-2 border rounded-lg" />
          </div>
          <input name="address" value={formData.address} onChange={handleChange} required placeholder="Address" className="w-full px-3 py-2 border rounded-lg" />
          <textarea name="description" value={formData.description} onChange={handleChange} rows={3} placeholder="Describe your issue" className="w-full px-3 py-2 border rounded-lg" />

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="px-4 py-2 rounded-lg border border-gray-300">Cancel</button>
            <button type="submit" className="px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700">Confirm Booking</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default BookingModal;