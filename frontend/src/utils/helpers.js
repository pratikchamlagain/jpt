export const getInitials = (name = "") =>
  name.split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2);

export const fmtNPR = (n) => Number(n || 0).toLocaleString("en-IN");

export const openMaps = (address) =>
  window.open("https://www.google.com/maps/dir/?api=1&destination=" + encodeURIComponent(address), "_blank");

export const dialPhone = (phone) => {
  if (!phone) return;
  window.location.href = `tel:${phone}`;
};

export const timeAgo = (dateStr) => {
  const diff = Date.now() - new Date(dateStr).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1)  return "Just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
};

export const formatTime = (dateStr) =>
  new Date(dateStr).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

export const formatDate = (dateStr) =>
  new Date(dateStr).toLocaleDateString([], { day: "numeric", month: "short", year: "numeric" });
