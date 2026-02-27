import Booking from "../../../fixly-backend/src/models/Booking.model.js";

// Create a new booking
export const createBooking = async (req, res) => {
  try {
    const { name, email, phone, address, date, description, service } = req.body;

    if (!name || !email || !phone || !address || !date || !service) {
      return res.status(400).json({ error: "All fields are required" });
    }

    // Handle uploaded photos
    const photos = req.files ? req.files.map(file => `/uploads/${file.filename}`) : [];

    const booking = new Booking({
      name,
      email,
      phone,
      address,
      date,
      description,
      photos,
      service,
      status: "pending",
    });

    await booking.save();
    res.status(201).json({ message: "✅ Booking created successfully", booking });
  } catch (error) {
    console.error("Error creating booking:", error);
    res.status(500).json({ error: error.message });
  }
};

// Get all bookings
export const getAllBookings = async (req, res) => {
  try {
    const bookings = await Booking.find().sort({ createdAt: -1 });
    res.json(bookings);
  } catch (error) {
    console.error("Error fetching bookings:", error);
    res.status(500).json({ error: error.message });
  }
};

// Get booking by ID
export const getBookingById = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ error: "Booking not found" });
    }
    res.json(booking);
  } catch (error) {
    console.error("Error fetching booking:", error);
    res.status(500).json({ error: error.message });
  }
};

// Update booking status
export const updateBookingStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ["pending", "accepted", "completed", "cancelled"];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: "Invalid status" });
    }

    const booking = await Booking.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    if (!booking) {
      return res.status(404).json({ error: "Booking not found" });
    }

    res.json({ message: "✅ Booking updated", booking });
  } catch (error) {
    console.error("Error updating booking:", error);
    res.status(500).json({ error: error.message });
  }
};

// Delete booking
export const deleteBooking = async (req, res) => {
  try {
    const booking = await Booking.findByIdAndDelete(req.params.id);
    if (!booking) {
      return res.status(404).json({ error: "Booking not found" });
    }
    res.json({ message: "✅ Booking deleted successfully" });
  } catch (error) {
    console.error("Error deleting booking:", error);
    res.status(500).json({ error: error.message });
  }
};
