require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const { DataTypes } = require('sequelize');
const { sequelize } = require('./models');
const bcrypt = require('bcryptjs');
const { User, Service } = require('./models');

const app = express();
const PORT = process.env.PORT || 5000;

// ────────────────────────────────────────────────
// Middleware
// ────────────────────────────────────────────────
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ────────────────────────────────────────────────
// Routes
// ────────────────────────────────────────────────
app.use('/api/auth', require('./routes/auth.routes'));
app.use('/api/admin', require('./routes/admin.routes'));
app.use('/api/customer', require('./routes/customer.routes'));
app.use('/api/technician', require('./routes/technician.routes'));

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    message: 'Fixly Admin API Running',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(500).json({
    success: false,
    message: 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// ────────────────────────────────────────────────
// Auto-setup: seed services & create default admin
// ────────────────────────────────────────────────
const ensureUsersSchema = async () => {
  const queryInterface = sequelize.getQueryInterface();
  const usersTable = await queryInterface.describeTable('users');

  if (!usersTable.first_login) {
    await queryInterface.addColumn('users', 'first_login', {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true
    });
    console.log('✅ Added missing column: users.first_login');
  }
};

const autoSetup = async () => {
  try {
    console.log('🔍 Running auto-setup...\n');

    // 1. Seed services if none exist
    const serviceCount = await Service.count();
    if (serviceCount === 0) {
      console.log('📦 Seeding initial services...');
      const services = [
        { name: 'Plumber', icon: '🔧', description: 'Plumbing services', base_price: 500 },
        { name: 'Electrician', icon: '⚡', description: 'Electrical services', base_price: 600 },
        { name: 'Carpenter', icon: '🔨', description: 'Carpentry services', base_price: 700 },
        { name: 'Cleaning', icon: '🧹', description: 'Cleaning services', base_price: 400 },
        { name: 'Painter', icon: '🎨', description: 'Painting services', base_price: 550 },
        { name: 'AC Repair', icon: '❄️', description: 'AC repair services', base_price: 800 }
      ];
      await Service.bulkCreate(services);
      console.log('✅ Services seeded successfully!\n');
    } else {
      console.log(`✅ ${serviceCount} services already exist\n`);
    }

    // 2. Create default admin if none exists
    const adminExists = await User.findOne({ where: { role: 'admin' } });
    if (!adminExists) {
      console.log('👤 Creating default admin user...');
      const hashedPassword = await bcrypt.hash('Admin@123', 10);
      await User.create({
        name: 'Admin User',
        email: 'admin@fixly.com',
        password: hashedPassword,
        phone: '9876543210',
        role: 'admin',
        is_verified: true,
        is_active: true
      });
      console.log('✅ Admin created!');
      console.log('   Email:    admin@fixly.com');
      console.log('   Password: Admin@123\n');
    } else {
      console.log('✅ Admin user already exists\n');
    }

    console.log('🎉 Auto-setup complete!\n');
  } catch (error) {
    console.error('❌ Auto-setup failed:', error.message);
  }
};

// ────────────────────────────────────────────────
// Start server
// ────────────────────────────────────────────────
sequelize.sync({ alter: process.env.DB_SYNC_ALTER === 'true' })
  .then(async () => {
    console.log('✅ Database synced successfully');
    await ensureUsersSchema();
    await autoSetup(); // Run once on startup
    app.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
      console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`🗄️  Database: ${process.env.DB_NAME || 'connected'}`);
      console.log(`📡 Health check: http://localhost:${PORT}/api/health`);
      console.log('Press Ctrl+C to stop\n');
    });
  })
  .catch((err) => {
    console.error('❌ Failed to sync database:', err.message);
    process.exit(1);
  });

module.exports = app;