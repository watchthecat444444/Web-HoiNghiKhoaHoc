export const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";

async function request(path, { method = "GET", body, headers = {}, ...rest } = {}) {
  const isForm = typeof FormData !== 'undefined' && body instanceof FormData;
  const res = await fetch(`${API_BASE}${path}`, {
    method,
    credentials: "include",
    headers: {
      ...(isForm ? {} : { "Content-Type": "application/json" }),
      ...headers,
    },
    body: body ? (isForm ? body : JSON.stringify(body)) : undefined,
    ...rest,
  });

  const contentType = res.headers.get("content-type") || "";
  const isJson = contentType.includes("application/json");
  const data = isJson ? await res.json().catch(() => ({})) : await res.text();

  if (!res.ok) {
    const msg = isJson && data?.message ? data.message : res.statusText;
    const err = new Error(msg || "Request failed");
    err.status = res.status;
    err.data = data;
    throw err;
  }

  return data;
}

export const api = {
  login: (payload) => request("/api/auth/login", { method: "POST", body: payload }),
  register: (payload) => request("/api/auth/register", { method: "POST", body: payload }),
  logout: () => request("/api/auth/logout", { method: "POST" }),
  session: () => request("/api/auth/session"),
  // Profile
  getMe: () => request("/api/me"),
  updateMe: (payload) => request("/api/me", { method: "PUT", body: payload }),
  changePassword: (payload) => request("/api/me/password", { method: "POST", body: payload }),
  uploadAvatar: (formData) => request("/api/me/avatar", { method: "POST", body: formData }),
  deleteAvatar: () => request("/api/me/avatar", { method: "DELETE" }),
  forgotPassword: (email) => request("/api/auth/forgot-password", { method: "POST", body: { email } }),
  resetPassword: (payload) => request("/api/auth/reset-password", { method: "POST", body: payload }),
  // Papers
  submitPaper: (formData) => request("/api/papers", { method: "POST", body: formData }),
  listMyPapers: () => request("/api/papers/mine"),
  getPaper: (id) => request(`/api/papers/${id}`),
  submitRevision: (id, formData) => request(`/api/papers/${id}/revisions`, { method: "POST", body: formData }),
  googleLogin: (idToken) => request("/api/auth/google", { method: "POST", body: { idToken } }),
  // Reviewer
  reviewerAssignments: () => request("/api/reviewer/assignments"),
  reviewerPaper: (paperId) => request(`/api/reviewer/papers/${paperId}`),
  submitReview: (payload) => request("/api/reviewer/reviews", { method: "POST", body: payload }),
  reviewerGetReview: (assignmentId) => request(`/api/reviewer/reviews/${assignmentId}`),
  // Organizer
  orgListPapers: () => request("/api/organizer/papers"),
  orgPaper: (id) => request(`/api/organizer/papers/${id}`),
  orgPaperAssignments: (id) => request(`/api/organizer/papers/${id}/assignments`),
  orgAssignReviewers: (id, payload) => request(`/api/organizer/papers/${id}/assign`, { method: "POST", body: payload }),
  orgPaperReviews: (id) => request(`/api/organizer/papers/${id}/reviews`),
  orgDecision: (id, decision, note) => request(`/api/organizer/papers/${id}/decision`, { method: "POST", body: { decision, ...(note ? { note } : {}) } }),
  orgOrgUsers: () => request("/api/organizer/members/users"),
  orgMembershipRequests: () => request("/api/organizer/members/requests"),
  orgCreateMembershipRequest: (userId) =>
    request("/api/organizer/members/requests", {
      method: "POST",
      body: { userId },
    }),
  orgRemoveMember: (userId) =>
    request(`/api/organizer/members/${userId}`, { method: "DELETE" }),
  // Schedule
  scheduleList: () => request("/api/schedule"),
  scheduleAcceptedPapers: () => request("/api/schedule/accepted-papers"),
  scheduleCreate: (payload) => request("/api/schedule", { method: "POST", body: payload }),
  scheduleUpdate: (id, payload) => request(`/api/schedule/${id}`, { method: "PUT", body: payload }),
  scheduleDelete: (id) => request(`/api/schedule/${id}`, { method: "DELETE" }),
  scheduleListByRequest: (requestId) => request(`/api/schedule/by-request/${requestId}`),
  scheduleRequestsList: () => request("/api/schedule-requests"),
  scheduleRequestCreate: (payload) => request("/api/schedule-requests", { method: "POST", body: payload }),
  // Notifications
  notifications: () => request("/api/notifications"),
  notificationDelete: (id) => request(`/api/notifications/${id}`, { method: "DELETE" }),
  notificationMarkRead: (id) => request(`/api/notifications/${id}/read`, { method: "POST" }),
  // News (public)
  newsList: () => request("/api/news"),
  newsDetail: (id) => request(`/api/news/${id}`),
  // Admin News
  adminNewsList: () => request("/api/admin/news"),
  adminNewsGet: (id) => request(`/api/admin/news/${id}`),
  adminNewsCreate: (payload) => request("/api/admin/news", { method: "POST", body: payload }),
  adminNewsUpdate: (id, payload) => request(`/api/admin/news/${id}`, { method: "PUT", body: payload }),
  adminNewsDelete: (id) => request(`/api/admin/news/${id}`, { method: "DELETE" }),
  adminNewsUnhide: (id) => request(`/api/admin/news/${id}/unhide`, { method: "POST" }),
  adminNewsUpload: (file) => {
    const fd = new FormData();
    fd.append('file', file);
    return request(`/api/admin/news/upload`, { method: 'POST', body: fd });
  },
  // Settings
  getSettings: () => request("/api/settings"),
  updateSettings: (payload) => request("/api/settings", { method: "PUT", body: payload }),
  publicStats: () => request("/api/public/stats"),
  uploadBrochure: (file) => {
    const fd = new FormData();
    fd.append("file", file);
    return request("/api/settings/brochure", { method: "POST", body: fd });
  },
  publicMeta: () => request("/api/public/meta"),
  publicScheduleList: () => request("/api/public/schedule"),
  // Admin Users
  adminListUsers: () => request("/api/admin/users"),
  adminGetUser: (id) => request(`/api/admin/users/${id}`),
  adminUpdateUserRole: (id, role) => request(`/api/admin/users/${id}/role`, { method: "PUT", body: { role } }),
  adminUpdateUserMeta: (id, payload) => request(`/api/admin/users/${id}/meta`, { method: "PUT", body: payload }),
  adminDeleteUser: (id) => request(`/api/admin/users/${id}`, { method: "DELETE" }),
  adminListOrgs: () => request("/api/admin/orgs"),
  adminCreateOrg: (name) => request("/api/admin/orgs", { method: "POST", body: { name } }),
  adminListFields: () => request("/api/admin/fields"),
  adminCreateField: (name) => request("/api/admin/fields", { method: "POST", body: { name } }),
  adminListMembershipRequests: () => request("/api/admin/membership-requests"),
  adminDecideMembershipRequest: (id, decision) =>
    request(`/api/admin/membership-requests/${id}/decision`, {
      method: "POST",
      body: { decision },
    }),
  // Stats
  statsPapersByStatus: () => request("/api/stats/papers-by-status"),
  statsPapersByTopic: () => request("/api/stats/papers-by-topic"),
  statsUsersByRole: () => request("/api/stats/users-by-role"),
  statsExportCsv: () => request("/api/stats/export.csv"),
  // Documents
  docInvitation: (payload) => request("/api/documents/invitation", { method: "POST", body: payload }),
  docInvitationEmail: (payload) =>
    request("/api/documents/invitation/email", { method: "POST", body: payload }),
  docCertificate: (payload) =>
    request("/api/documents/certificate", { method: "POST", body: payload }),
  docHistory: () => request("/api/documents/history"),
};

export default api;
