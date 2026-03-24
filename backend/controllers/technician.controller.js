const { Op } = require('sequelize');
const { Booking, Service, User, Payment, Notification, Conversation } = require('../models');

const bookingInclude = [
	{ model: User, as: 'customer', attributes: ['id', 'name', 'phone', 'address'] },
	{ model: Service, as: 'service', attributes: ['id', 'name', 'icon', 'base_price'] },
];

exports.getDashboard = async (req, res) => {
	try {
		const technicianId = req.user.id;

		const [availableJobs, activeJobs, completedJobs, pendingPayout] = await Promise.all([
			Booking.count({ where: { status: 'pending', technician_id: null } }),
			Booking.count({
				where: {
					technician_id: technicianId,
					status: { [Op.in]: ['accepted', 'in-progress'] },
				},
			}),
			Booking.count({ where: { technician_id: technicianId, status: 'completed' } }),
			Payment.sum('technician_amount', {
				where: {
					technician_id: technicianId,
					status: { [Op.in]: ['pending', 'processing'] },
				},
			}),
		]);

		return res.json({
			success: true,
			data: {
				availableJobs,
				activeJobs,
				completedJobs,
				pendingPayout: Number(pendingPayout || 0),
			},
		});
	} catch (error) {
		console.error('Technician dashboard error:', error);
		return res.status(500).json({ success: false, message: 'Server error' });
	}
};

exports.getAvailableJobs = async (req, res) => {
	try {
		const jobs = await Booking.findAll({
			where: {
				status: 'pending',
				technician_id: null,
			},
			include: bookingInclude,
			order: [['created_at', 'DESC']],
		});

		return res.json({ success: true, data: jobs });
	} catch (error) {
		console.error('Get technician available jobs error:', error);
		return res.status(500).json({ success: false, message: 'Server error' });
	}
};

exports.getMyJobs = async (req, res) => {
	try {
		const jobs = await Booking.findAll({
			where: {
				technician_id: req.user.id,
				status: { [Op.in]: ['accepted', 'in-progress'] },
			},
			include: bookingInclude,
			order: [['booking_date', 'ASC'], ['booking_time', 'ASC']],
		});

		return res.json({ success: true, data: jobs });
	} catch (error) {
		console.error('Get technician jobs error:', error);
		return res.status(500).json({ success: false, message: 'Server error' });
	}
};

exports.getCompletedJobs = async (req, res) => {
	try {
		const jobs = await Booking.findAll({
			where: {
				technician_id: req.user.id,
				status: 'completed',
			},
			include: bookingInclude,
			order: [['updated_at', 'DESC']],
		});

		return res.json({ success: true, data: jobs });
	} catch (error) {
		console.error('Get technician completed jobs error:', error);
		return res.status(500).json({ success: false, message: 'Server error' });
	}
};

exports.acceptJob = async (req, res) => {
	try {
		const booking = await Booking.findByPk(req.params.id);
		if (!booking) {
			return res.status(404).json({ success: false, message: 'Booking not found' });
		}

		if (booking.status !== 'pending' || booking.technician_id) {
			return res.status(409).json({
				success: false,
				message: 'Booking is no longer available for assignment',
			});
		}

		booking.technician_id = req.user.id;
		booking.status = 'accepted';
		await booking.save();

		const [conversation] = await Conversation.findOrCreate({
			where: { booking_id: booking.id },
			defaults: {
				booking_id: booking.id,
				customer_id: booking.customer_id,
				technician_id: req.user.id,
				is_active: true,
				last_message_at: null,
			},
		});

		if (!conversation.is_active) {
			conversation.is_active = true;
			await conversation.save();
		}

		await Notification.create({
			user_id: booking.customer_id,
			type: 'technician_assigned',
			title: 'Technician Assigned',
			message: 'A technician has accepted your booking.',
			icon: 'user-check',
			color: 'blue',
			is_read: false,
		});

		const updated = await Booking.findByPk(booking.id, { include: bookingInclude });
		return res.json({ success: true, data: updated });
	} catch (error) {
		console.error('Technician accept booking error:', error);
		return res.status(500).json({ success: false, message: 'Server error' });
	}
};

exports.startJob = async (req, res) => {
	try {
		const booking = await Booking.findByPk(req.params.id);
		if (!booking) {
			return res.status(404).json({ success: false, message: 'Booking not found' });
		}

		if (booking.technician_id !== req.user.id) {
			return res.status(403).json({ success: false, message: 'Forbidden' });
		}

		if (booking.status !== 'accepted') {
			return res.status(409).json({ success: false, message: 'Only accepted jobs can be started' });
		}

		booking.status = 'in-progress';
		await booking.save();

		await Notification.create({
			user_id: booking.customer_id,
			type: 'technician_on_the_way',
			title: 'Technician On The Way',
			message: 'Your technician has started working on your booking.',
			icon: 'truck',
			color: 'indigo',
			is_read: false,
		});

		return res.json({ success: true, message: 'Job started successfully' });
	} catch (error) {
		console.error('Technician start booking error:', error);
		return res.status(500).json({ success: false, message: 'Server error' });
	}
};

exports.completeJob = async (req, res) => {
	try {
		const booking = await Booking.findByPk(req.params.id);
		if (!booking) {
			return res.status(404).json({ success: false, message: 'Booking not found' });
		}

		if (booking.technician_id !== req.user.id) {
			return res.status(403).json({ success: false, message: 'Forbidden' });
		}

		if (!['accepted', 'in-progress'].includes(booking.status)) {
			return res.status(409).json({ success: false, message: 'Only active jobs can be completed' });
		}

		booking.status = 'completed';
		await booking.save();

		await Notification.create({
			user_id: booking.customer_id,
			type: 'job_completed',
			title: 'Job Completed',
			message: 'Your technician marked the booking as completed.',
			icon: 'check-circle',
			color: 'green',
			is_read: false,
		});

		return res.json({ success: true, message: 'Job completed successfully' });
	} catch (error) {
		console.error('Technician complete booking error:', error);
		return res.status(500).json({ success: false, message: 'Server error' });
	}
};

exports.getProfile = async (req, res) => {
	try {
		const technician = await User.findByPk(req.user.id, {
			attributes: { exclude: ['password'] },
		});
		return res.json({ success: true, data: technician });
	} catch (error) {
		console.error('Technician profile error:', error);
		return res.status(500).json({ success: false, message: 'Server error' });
	}
};

exports.updateProfile = async (req, res) => {
	try {
		const technician = await User.findByPk(req.user.id);
		if (!technician) {
			return res.status(404).json({ success: false, message: 'Technician not found' });
		}

		const allowedFields = [
			'name',
			'phone',
			'address',
			'hourly_rate',
			'experience_years',
			'bank_name',
			'account_number',
			'account_holder_name',
		];
		const updates = {};
		allowedFields.forEach((field) => {
			if (req.body[field] !== undefined) {
				updates[field] = req.body[field];
			}
		});

		await technician.update(updates);
		const updated = await User.findByPk(req.user.id, { attributes: { exclude: ['password'] } });
		return res.json({ success: true, data: updated });
	} catch (error) {
		console.error('Technician update profile error:', error);
		return res.status(500).json({ success: false, message: 'Server error' });
	}
};
