const { notifications } = require("./mockData");

// GET /api/notifications
exports.getNotifications = async (req, res, next) => {
  try {
    const notifs = notifications
      .filter(n => n.recipient === req.user._id)
      .sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt));
    res.json({ success: true, data: notifs });
  } catch (err) { next(err); }
};

// PUT /api/notifications/read-all
exports.markAllRead = async (req, res, next) => {
  try {
    notifications.forEach(n => {
        if(n.recipient === req.user._id) n.read = true;
    });
    res.json({ success: true, message: "All notifications marked as read" });
  } catch (err) { next(err); }
};

// PUT /api/notifications/:id/read
exports.markOneRead = async (req, res, next) => {
  try {
     const n = notifications.find(n => n._id === req.params.id && n.recipient === req.user._id);
     if(n) n.read = true;
     res.json({ success: true });
  } catch (err) { next(err); }
};

// DELETE /api/notifications/:id
exports.deleteNotification = async (req, res, next) => {
  try {
    const idx = notifications.findIndex(n => n._id === req.params.id && n.recipient === req.user._id);
    if(idx !== -1) notifications.splice(idx, 1);
    res.json({ success: true });
  } catch (err) { next(err); }
};
