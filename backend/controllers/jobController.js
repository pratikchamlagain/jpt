const { jobs, notifications } = require("./mockData");

// GET /api/jobs/available  — pending jobs for technician to browse
exports.getAvailableJobs = async (req, res, next) => {
  try {
    const available = jobs.filter(j => j.status === "pending");
    res.json({ success: true, data: available });
  } catch (err) { next(err); }
};

// GET /api/jobs/my  — jobs assigned to this technician
exports.getMyJobs = async (req, res, next) => {
  try {
    const myJobs = jobs.filter(j => 
      j.technician === req.user._id && 
      (j.status === "accepted" || j.status === "in_progress")
    );
    res.json({ success: true, data: myJobs });
  } catch (err) { next(err); }
};

// GET /api/jobs/completed  — completed jobs history
exports.getCompletedJobs = async (req, res, next) => {
  try {
    const completed = jobs.filter(j => 
       j.technician === req.user._id && j.status === "completed"
    );
    res.json({ success: true, data: completed });
  } catch (err) { next(err); }
};

// GET /api/jobs/earnings  — earnings logic (mocked)
exports.getEarnings = async (req, res, next) => {
  try {
     const completedJobs = jobs.filter(j => j.technician === req.user._id && j.status === "completed");
     
     const byMonth = {};
     completedJobs.forEach((j) => {
       const d = new Date(j.completedAt || j.createdAt || new Date()); 
       // Fallback to createdAt or now if completedAt missing in mock
       
       const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
       const mon = d.toLocaleString("en-US", { month: "long" });
       
       if (!byMonth[key]) byMonth[key] = { month: mon, year: d.getFullYear(), amount: 0 };
       byMonth[key].amount += (j.price || 0);
     });

     const earningsList = Object.values(byMonth).sort((a, b) => b.year - a.year || b.month.localeCompare(a.month)); // Newest first maybe? Or oldest? Frontend doesn't sort strictly but let's go chronologically descending
     
     // Original code sorted by year/month ascending usually
     const earningsSorted = earningsList.sort((a, b) => a.year - b.year || new Date(`${a.month} 1, 2000`) - new Date(`${b.month} 1, 2000`));

     const total = earningsSorted.reduce((s, e) => s + e.amount, 0);

     // This month
     const now = new Date();
     const thisMonKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
     const thisMonthAmount = byMonth[thisMonKey]?.amount || 0;

     res.json({ success: true, data: { earnings: earningsSorted, total, thisMonth: thisMonthAmount } });
  } catch (err) { next(err); }
};

// POST /api/jobs/:id/accept
exports.acceptJob = async (req, res, next) => {
  try {
    const job = jobs.find(j => j._id === req.params.id);
    if (!job) return res.status(404).json({ success: false, message: "Job not found" });
    
    // In memory update
    job.technician = req.user._id;
    job.status     = "accepted";
    job.acceptedAt = new Date().toISOString();

    // notify customer (mock)
    notifications.push({
      _id: `notif_${Date.now()}`,
      recipient: job.customer._id,
      title: "Job Accepted",
      message: `${req.user.name} accepted your job request`,
      read: false,
      createdAt: new Date().toISOString()
    });

    res.json({ success: true, data: job });
  } catch (err) { next(err); }
};

// POST /api/jobs/:id/decline
exports.declineJob = async (req, res, next) => {
    // Just a placeholder for decline logic
    res.json({ success: true, message: "Job declined" });
};

// POST /api/jobs/:id/complete
exports.completeJob = async (req, res, next) => {
    const job = jobs.find(j => j._id === req.params.id);
    if(job) {
        job.status = "completed";
        job.completedAt = new Date().toISOString();
    }
    res.json({ success: true, data: job });
};
