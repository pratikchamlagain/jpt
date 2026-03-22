const { Sequelize, DataTypes } = require("sequelize");
const bcrypt = require("bcryptjs");
const { jobs, messages, notifications, mockUser } = require("../controllers/mockData");

const sequelize = new Sequelize(
  process.env.DB_NAME || "fixly",
  process.env.DB_USER || "postgres",
  process.env.DB_PASSWORD || "postgres",
  {
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT || 5432),
    dialect: "postgres",
    logging: false,
  }
);

const User = sequelize.define(
  "User",
  {
    _id: { type: DataTypes.STRING, primaryKey: true },
    name: { type: DataTypes.STRING, allowNull: false },
    email: { type: DataTypes.STRING, allowNull: false, unique: true },
    password: { type: DataTypes.STRING, allowNull: false },
    phone: { type: DataTypes.STRING, defaultValue: "" },
    address: { type: DataTypes.STRING, defaultValue: "" },
    avatar: { type: DataTypes.STRING, allowNull: true },
    role: {
      type: DataTypes.ENUM("technician", "customer", "admin"),
      defaultValue: "technician",
    },
    isActive: { type: DataTypes.BOOLEAN, defaultValue: true },
  },
  { tableName: "users" }
);

const Job = sequelize.define(
  "Job",
  {
    _id: { type: DataTypes.STRING, primaryKey: true },
    title: { type: DataTypes.STRING, allowNull: false },
    type: { type: DataTypes.STRING, allowNull: false },
    description: { type: DataTypes.TEXT, defaultValue: "" },
    price: { type: DataTypes.FLOAT, defaultValue: 0 },
    location: { type: DataTypes.JSONB, defaultValue: {} },
    status: {
      type: DataTypes.ENUM("pending", "accepted", "in_progress", "completed", "cancelled"),
      defaultValue: "pending",
    },
    customer: { type: DataTypes.STRING, allowNull: false },
    technician: { type: DataTypes.STRING, allowNull: true },
    acceptedAt: { type: DataTypes.DATE, allowNull: true },
    completedAt: { type: DataTypes.DATE, allowNull: true },
  },
  { tableName: "jobs" }
);

const Message = sequelize.define(
  "Message",
  {
    _id: { type: DataTypes.STRING, primaryKey: true },
    conversationId: { type: DataTypes.STRING, allowNull: false },
    sender: { type: DataTypes.STRING, allowNull: false },
    text: { type: DataTypes.TEXT, defaultValue: "" },
    imageUrl: { type: DataTypes.STRING, allowNull: true },
    type: {
      type: DataTypes.ENUM("text", "image", "location", "system"),
      defaultValue: "text",
    },
    readBy: { type: DataTypes.ARRAY(DataTypes.STRING), defaultValue: [] },
  },
  { tableName: "messages" }
);

const Notification = sequelize.define(
  "Notification",
  {
    _id: { type: DataTypes.STRING, primaryKey: true },
    recipient: { type: DataTypes.STRING, allowNull: false },
    title: { type: DataTypes.STRING, allowNull: false },
    message: { type: DataTypes.TEXT, allowNull: false },
    type: { type: DataTypes.STRING, defaultValue: "info" },
    read: { type: DataTypes.BOOLEAN, defaultValue: false },
  },
  { tableName: "notifications" }
);

const seedUsersFromJobs = () => {
  const users = [];
  const byId = new Map();

  const pushUser = (u, role = "customer") => {
    if (!u || !u._id || byId.has(u._id)) return;
    const row = {
      _id: u._id,
      name: u.name || "Unknown",
      email: u.email || `${u._id}@fixly.local`,
      password: bcrypt.hashSync(u.password || "password123", 12),
      phone: u.phone || "",
      address: u.address || "",
      avatar: u.avatar || null,
      role,
      isActive: true,
    };
    byId.set(row._id, row);
    users.push(row);
  };

  pushUser(mockUser, "technician");
  for (const j of jobs) {
    pushUser(j.customer, "customer");
  }

  return users;
};

const syncAndSeed = async () => {
  await sequelize.sync();

  const userCount = await User.count();
  if (userCount === 0) {
    await User.bulkCreate(seedUsersFromJobs());
  }

  const jobCount = await Job.count();
  if (jobCount === 0) {
    await Job.bulkCreate(
      jobs.map((j) => ({
        _id: j._id,
        title: j.title,
        type: j.type,
        description: j.description,
        price: j.price,
        location: j.location,
        status: j.status,
        customer: j.customer?._id,
        technician: j.technician || null,
        acceptedAt: j.acceptedAt || null,
        completedAt: j.completedAt || null,
        createdAt: j.createdAt ? new Date(j.createdAt) : undefined,
        updatedAt: j.createdAt ? new Date(j.createdAt) : undefined,
      }))
    );
  }

  const messageCount = await Message.count();
  if (messageCount === 0) {
    await Message.bulkCreate(
      messages.map((m) => ({
        _id: m._id,
        conversationId: m.conversationId,
        sender: m.sender?._id,
        text: m.text || "",
        imageUrl: m.imageUrl || null,
        type: m.type || "text",
        readBy: m.readBy || [],
        createdAt: m.createdAt ? new Date(m.createdAt) : undefined,
        updatedAt: m.createdAt ? new Date(m.createdAt) : undefined,
      }))
    );
  }

  const notificationCount = await Notification.count();
  if (notificationCount === 0) {
    await Notification.bulkCreate(
      notifications.map((n) => ({
        _id: n._id,
        recipient: n.recipient,
        title: n.title,
        message: n.message,
        type: n.type || "info",
        read: !!n.read,
        createdAt: n.createdAt ? new Date(n.createdAt) : undefined,
        updatedAt: n.createdAt ? new Date(n.createdAt) : undefined,
      }))
    );
  }
};

module.exports = {
  sequelize,
  User,
  Job,
  Message,
  Notification,
  syncAndSeed,
};
