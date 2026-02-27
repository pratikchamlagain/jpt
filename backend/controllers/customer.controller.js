const { Booking, Service, User } = require('../models');

const getServices = async (req, res) => {
  try {
    const services = await Service.findAll({
      where: { is_active: true },
      order: [['name', 'ASC']]
    });

    return res.json({
      success: true,
      data: services
    });
  } catch (error) {
    console.error('Get services error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch services',
      error: error.message
    });
  }
};

const createBooking = async (req, res) => {
  try {
    const { service_id, booking_date, booking_time, location, description, photo_url } = req.body;

    if (!service_id || !booking_date || !booking_time || !location) {
      return res.status(400).json({
        success: false,
        message: 'service_id, booking_date, booking_time and location are required'
      });
    }

    const service = await Service.findByPk(service_id);
    if (!service || !service.is_active) {
      return res.status(404).json({
        success: false,
        message: 'Service not found or inactive'
      });
    }

    const booking = await Booking.create({
      customer_id: req.user.id,
      service_id,
      booking_date,
      booking_time,
      location,
      description: description || null,
      photo_url: photo_url || null,
      status: 'pending',
      total_amount: service.base_price
    });

    return res.status(201).json({
      success: true,
      message: 'Booking created successfully',
      data: booking
    });
  } catch (error) {
    console.error('Create booking error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to create booking',
      error: error.message
    });
  }
};

const getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.findAll({
      where: { customer_id: req.user.id },
      include: [
        {
          model: Service,
          as: 'service',
          attributes: ['id', 'name', 'description', 'icon', 'base_price']
        },
        {
          model: User,
          as: 'technician',
          attributes: ['id', 'name', 'email', 'phone', 'profile_image']
        }
      ],
      order: [['createdAt', 'DESC']]
    });

    return res.json({
      success: true,
      data: bookings
    });
  } catch (error) {
    console.error('Get my bookings error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch bookings',
      error: error.message
    });
  }
};

const cancelBooking = async (req, res) => {
  try {
    const booking = await Booking.findOne({
      where: {
        id: req.params.id,
        customer_id: req.user.id
      }
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    if (!['pending', 'accepted'].includes(booking.status)) {
      return res.status(400).json({
        success: false,
        message: `Booking cannot be cancelled in ${booking.status} status`
      });
    }

    booking.status = 'cancelled';
    await booking.save();

    return res.json({
      success: true,
      message: 'Booking cancelled successfully',
      data: booking
    });
  } catch (error) {
    console.error('Cancel booking error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to cancel booking',
      error: error.message
    });
  }
};

module.exports = {
  getServices,
  createBooking,
  getMyBookings,
  cancelBooking
};
