const API_BASE_URL =
  import.meta.env.VITE_API_URL || "https://api.lovetoday.co.in";

export type ApiMessageResponse = {
  message?: string;
};

export type AdminProfile = {
  email: string;
  username: string;
  role: string;
  profilePictureUrl?: string | null;
  createdAt?: string;
  updatedAt?: string;
};

export type GenderStatsByDate = {
  date: string;
  count: number;
  male: number;
  female: number;
  other: number;
  paidMale: number;
  unpaidMale: number;
};

export type DashboardGenderStats = {
  success: boolean;
  city: string;
  filter: string;
  startDate: string;
  endDate: string;
  genderStats: {
    male: number;
    female: number;
    other: number;
    paidMale: number;
    unpaidMale: number;
  };
  genderStatsByDate: GenderStatsByDate[];
};

export type AdminUser = {
  _id: string;
  userId?: string;
  name?: string;
  firstName?: string;
  lastName?: string;
  phoneNumber?: string;
  dateOfBirth?: string | null;
  gender?: string;
  city?: string | null;
  district?: string | null;
  state?: string | null;
  activeProfilePhoto?: string | null;
  isDeleted?: boolean;
  isBlocked?: boolean;
  approvedByAdmin?: boolean;
  status?: string;
  reportCount?: number;
  isReported?: boolean;
  isHighRisk?: boolean;
  createdAt?: string;
  lastActiveAt?: string | null;
};

export type AdminUsersResponse = {
  success: boolean;
  data: AdminUser[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
  stats: {
    totalVerified: number;
    totalActive: number;
    totalInactive: number;
    totalDeleted: number;
    totalReported: number;
    totalHighRisk: number;
  };
};

export type PendingProfileVerification = AdminUser & {
  profilePhotos?: string[];
  verificationStatus?: string;
  verificationAttemptCount?: number;
  verification?: { status?: string; reason?: string; attemptCount?: number };
};

export type PendingProfileVerificationsResponse = {
  success: boolean;
  data: PendingProfileVerification[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
  stats?: { pendingCount: number; rejectedCount: number; totalCount: number };
};

export type AdminUserProfile = AdminUser & {
  bio?: string | null;
  location?: string | null;
  city?: string | null;
  district?: string | null;
  state?: string | null;
  countryCode?: string | null;
  education?: string | null;
  occupation?: string | null;
  drinksAlcohol?: string | boolean | null;
  smokes?: string | boolean | null;
  drinkingHabit?: string | null;
  smokingHabit?: string | null;
  pincode?: string | number | null;
  height?: number | string | null;
  languages?: Array<string | { name?: string; title?: string }>;
  selectedCategories?: Array<string | { name?: string; title?: string }>;
  interests?: Array<string | { title?: string; name?: string }>;
  interestSelections?: Array<{
    interestId?: { title?: string };
    categoryIds?: Array<{ name?: string }>;
  }>;
  profilePhotos?: string[];
  subscription?:
    | (Record<string, unknown> & {
        status?: string;
        validTill?: string;
        expiresAt?: string;
      })
    | null;
  plan?:
    | (Record<string, unknown> & { name?: string; title?: string })
    | string
    | null;
  totalSpend?: number;
  deletedAt?: string | null;
  purgeAfter?: string | null;
  verification?: {
    status?: string;
    reason?: string | null;
    attemptCount?: number;
  };
  reportCount?: number;
  isReported?: boolean;
  isHighRisk?: boolean;
  dateOfBirth?: string | null;
  status?: string;
  isDeleted?: boolean;
  isBlocked?: boolean;
  lastActiveAt?: string | null;
  createdAt?: string;
  updatedAt?: string;
};

export type AdminUserActivity = {
  id: string;
  timestamp: string;
  action: string;
  status: string;
  device?: string | null;
  location?: string | null;
};

export type AdminUserActivityResponse = {
  success: boolean;
  activities: AdminUserActivity[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
};

export type AdminUserReport = {
  id: string;
  reason: string;
  description?: string;
  reportedAt: string;
  reporter: AdminUser & { id?: string; countryCode?: string | null; profileImage?: string | null };
};

export type AdminUserReportsResponse = {
  success: boolean;
  reportedUser: AdminUserProfile;
  reports: AdminUserReport[];
  pagination: { total: number; page: number; limit: number; totalPages: number };
};

export type AdminInterest = {
  _id: string;
  title: string;
  isActive: boolean;
  isDeleted?: boolean;
  categories: Array<{ _id: string; name: string }>;
};

export type AdminInterestsResponse = {
  success: boolean;
  data: AdminInterest[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
  message?: string;
};

export type AdminNotification = {
  _id: string;
  title: string;
  message: string;
  attachment: string | null;
  userCategories: string[];
  scheduledFor: string | null;
  isScheduled: boolean;
  status: string;
  sentAt: string | null;
  totalRecipients: number;
  recipients: string[];
  createdBy?: { _id: string; email: string; username: string };
  createdAt: string;
  updatedAt?: string;
  __v?: number;
};

export type AdminNotificationsResponse = {
  success: boolean;
  data: AdminNotification[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
};

export type AdminAlert = {
  id: string;
  title?: string;
  message?: string;
  description?: string;
  body?: string;
  details?: string;
  type?: string;
  eventType?: string;
  createdAt?: string;
  timestamp?: string;
  isRead?: boolean;
  read?: boolean;
  [key: string]: unknown;
};

export type AdminAlertsResponse = {
  success: boolean;
  data?: AdminAlert[];
  alerts?: AdminAlert[];
  pagination?: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
  message?: string;
};

export type AdminEntryPlan = {
  _id: string;
  key: string;
  name: string;
  description?: string;
  amount: number;
  amountInRupees?: number;
  currency: string;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
};

export type AdminEntryPlanResponse = {
  success: boolean;
  data: AdminEntryPlan;
  message?: string;
};

export type JoiningManagementRecord = {
  id: string;
  name: string;
  phoneNumber: string;
  countryCode?: string | null;
  profilePictureUrl?: string | null;
  subscriptionPlan?: string | { name?: string; title?: string } | null;
  joiningDate: string;
  joiningSource: string;
  joiningAmount: number;
  joiningBonusAmount?: number;
  referralCode?: string | null;
  referrer?: unknown;
};

export type JoiningManagementResponse = {
  success: boolean;
  data: JoiningManagementRecord[];
  pagination: { total: number; page: number; limit: number; totalPages: number };
  stats?: { totalJoiningBonusAmount?: number; currency?: string };
  dateFilter?: string;
  startDate?: string | null;
  endDate?: string | null;
};

export type DashboardProfilePreview = {
  _id: string;
  name?: string;
  firstName?: string;
  lastName?: string;
  phoneNumber?: string;
  dateOfBirth?: string | null;
  verificationStatus?: string;
  status?: string;
  createdAt?: string;
  lastActiveAt?: string | null;
  reportCount?: number;
  isReported?: boolean;
  isHighRisk?: boolean;
};

export type DashboardSummaryResponse = {
  success: boolean;
  city: string;
  date: string | null;
  dateFilter: string | null;
  startDate: string | null;
  endDate: string | null;
  summary: {
    totalMatches: number;
    totalUsersCount: number;
    activeUsersCount: number;
    inactiveUsersCount: number;
    deletedAccountsCount: number;
    pendingProfilesCount: number;
    rejectedProfilesCount: number;
    revenue: {
      total: number;
      subscriptionRevenue: number;
      entryPlanRevenue: number;
      currency: string;
    };
    joiningBonusAmount: number;
    subscription: {
      newSubscriberPercent: number;
      retentionRate: number;
      cancellationRate: number;
      counts: {
        everSubscribed: number;
        activeSubscribers: number;
        newSubscribers: number;
        cancelledSubscribers: number;
        cancelledImmediately: number;
        cancelScheduledAtPeriodEnd: number;
        expiredInPeriod: number;
        renewedInPeriod: number;
      };
      periodDays: number;
    };
  };
  usersByGeolocation: {
    withCoordinates: number;
    withoutCoordinates: number;
    cities: Array<{ city: string; count: number }>;
    cityCountTotal: number;
  };
  rejectedProfiles: DashboardProfilePreview[];
  pendingProfiles: DashboardProfilePreview[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
  sortBy: string;
  sortOrder: string;
};

type LoginResponse = ApiMessageResponse & {
  accessToken?: string;
  access_token?: string;
  token?: string;
  data?: { accessToken?: string; access_token?: string; token?: string };
  tokens?: { accessToken?: string; access_token?: string };
};

// Shared HTTP API helper — adds auth headers, parses JSON, and surfaces errors.
export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const headers = new Headers(options.headers);
  if (!headers.has("Content-Type") && !(options.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }
  const accessToken = sessionStorage.getItem("adminAccessToken");
  if (accessToken && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${accessToken}`);
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(data?.message || `Request failed (${response.status})`);
  }

  return data as T;
}

// Section: Admin Authentication APIs — sign in to the admin panel.
export function loginAdmin(email: string, password: string) {
  return apiRequest<LoginResponse>("/api/v1/admin/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  }).then((result) => {
    const token =
      result.accessToken ??
      result.access_token ??
      result.token ??
      result.data?.accessToken ??
      result.data?.access_token ??
      result.data?.token ??
      result.tokens?.accessToken ??
      result.tokens?.access_token;
    if (token) sessionStorage.setItem("adminAccessToken", token);
    return result;
  });
}

// Section: Admin Authentication APIs — end the signed-in admin session.
export function logoutAdmin() {
  return apiRequest<ApiMessageResponse>("/api/v1/admin/auth/logout", {
    method: "POST",
  });
}

// Section: Admin Profile APIs — fetch the signed-in admin and update the photo.
export function getCurrentAdminProfile() {
  const path = "/api/v1/admin/settings/me";
  console.info(
    `[Admin Profile API] GET ${API_BASE_URL}${path} — request started`,
  );

  return apiRequest<{ success: boolean; profile: AdminProfile }>(path, {
    method: "GET",
  })
    .then((result) => {
      console.info("[Admin Profile API] Request completed", {
        success: result.success,
        hasProfile: Boolean(result.profile),
        hasProfilePicture: Boolean(result.profile?.profilePictureUrl),
      });
      return result;
    })
    .catch((error: unknown) => {
      console.error(
        "[Admin Profile API] Request failed",
        error instanceof Error ? error.message : error,
      );
      throw error;
    });
}

export function updateAdminProfilePicture(photo: File) {
  const formData = new FormData();
  formData.append("photo", photo);
  return apiRequest<{
    success: boolean;
    profile: AdminProfile;
    message?: string;
  }>("/api/v1/admin/settings/profile-picture", {
    method: "PATCH",
    body: formData,
  });
}

// Section: Admin Settings APIs — change the signed-in admin password.
export function changeAdminPassword(
  currentPassword: string,
  newPassword: string,
  confirmPassword: string,
) {
  return apiRequest<{ success: boolean; message?: string }>(
    "/api/v1/admin/settings/change-password",
    {
      method: "PATCH",
      body: JSON.stringify({ currentPassword, newPassword, confirmPassword }),
    },
  );
}

// Section: Admin Password Recovery APIs — send, verify, and reset credentials.
export function sendAdminPasswordResetOtp(email: string) {
  return apiRequest<ApiMessageResponse>("/api/v1/admin/auth/forgot-password", {
    method: "POST",
    body: JSON.stringify({ email }),
  });
}

export function verifyAdminPasswordResetOtp(email: string, otp: string) {
  return apiRequest<ApiMessageResponse>("/api/v1/admin/auth/verify-otp", {
    method: "POST",
    body: JSON.stringify({ email, otp }),
  });
}

export function resetAdminPassword(
  email: string,
  otp: string,
  password: string,
) {
  return apiRequest<ApiMessageResponse>("/api/v1/admin/auth/reset-password", {
    method: "POST",
    body: JSON.stringify({ email, otp, password }),
  });
}

// Section: Dashboard APIs — summary and city-based gender statistics.
export function getDashboardGenderStats({
  city,
  filter,
  startDate,
  endDate,
}: {
  city: string;
  filter: string;
  startDate?: string;
  endDate?: string;
}) {
  const query = new URLSearchParams({ city, filter });
  if (startDate) query.set("startDate", startDate);
  if (endDate) query.set("endDate", endDate);
  return apiRequest<DashboardGenderStats>(
    `/api/v1/admin/users/stats/gender?${query.toString()}`,
  );
}

export function getDashboardSummary({
  city,
  startDate,
  endDate,
}: {
  city: string;
  startDate: string;
  endDate: string;
}) {
  const query = new URLSearchParams({ city, startDate, endDate });
  return apiRequest<DashboardSummaryResponse>(
    `/api/v1/admin/users/stats?${query.toString()}`,
    { method: "GET" },
  );
}

// Section: User Management APIs — searchable, filterable user listing.
export function getAdminUsers({
  page = 1,
  limit = 20,
  userCategory = "all",
  status,
  state,
  dateFilter,
  startDate,
  endDate,
  sortBy,
  sortOrder,
  search,
}: {
  page?: number;
  limit?: number;
  userCategory?: string;
  status?: string;
  state?: string;
  dateFilter?: string;
  startDate?: string;
  endDate?: string;
  sortBy?: string;
  sortOrder?: string;
  search?: string;
} = {}) {
  const query = new URLSearchParams({
    page: String(page),
    limit: String(limit),
    userCategory,
  });
  if (status) query.set("status", status);
  if (state) query.set("state", state);
  if (dateFilter) query.set("dateFilter", dateFilter);
  if (startDate) query.set("startDate", startDate);
  if (endDate) query.set("endDate", endDate);
  if (sortBy) query.set("sortBy", sortBy);
  if (sortOrder) query.set("sortOrder", sortOrder);
  if (search?.trim()) query.set("search", search.trim());
  return apiRequest<AdminUsersResponse>(
    `/api/v1/admin/users?${query.toString()}`,
  );
}

// Section: Rejected User Profile APIs — pending/rejected profile listing.
export function getPendingProfileVerifications({
  page = 1,
  limit = 20,
  dateFilter,
  date,
  startDate,
  endDate,
  state,
  sortBy,
  sortOrder,
}: {
  page?: number;
  limit?: number;
  dateFilter?: string;
  date?: string;
  startDate?: string;
  endDate?: string;
  state?: string;
  sortBy?: string;
  sortOrder?: string;
} = {}) {
  const query = new URLSearchParams({
    status: "pending",
    page: String(page),
    limit: String(limit),
  });
  if (dateFilter) query.set("dateFilter", dateFilter);
  if (date) query.set("date", date);
  if (startDate) query.set("startDate", startDate);
  if (endDate) query.set("endDate", endDate);
  if (state) query.set("state", state);
  if (sortBy) query.set("sortBy", sortBy);
  if (sortOrder) query.set("sortOrder", sortOrder);
  return apiRequest<PendingProfileVerificationsResponse>(
    `/api/v1/admin/users/pending-profile-verifications?${query.toString()}`,
    { method: "GET" },
  );
}

// Section: Rejected User Profile APIs — permanently delete a rejected user.
export function deleteRejectedUser(userId: string) {
  return apiRequest<ApiMessageResponse & { success?: boolean }>(
    `/api/v1/admin/users/${encodeURIComponent(userId)}/delete-rejected`,
    { method: "DELETE" },
  );
}

// Section: Rejected User Profile APIs — approve or update verification status.
export function updateAdminUserVerificationStatus(
  userId: string,
  verificationStatus: "accepted" | "rejected",
) {
  return apiRequest<ApiMessageResponse & { success?: boolean }>(
    `/api/v1/admin/users/${encodeURIComponent(userId)}/verification-status`,
    {
      method: "PATCH",
      body: JSON.stringify({ verificationStatus }),
    },
  );
}

// Section: User Profile APIs — profile details and activity history.
export function getAdminUserProfile(userId: string) {
  return apiRequest<{ success: boolean; user: AdminUserProfile }>(
    `/api/v1/admin/users/${encodeURIComponent(userId)}`,
  );
}

export function getAdminUserReports(userId: string, limit = 20) {
  const query = new URLSearchParams({ limit: String(limit) });
  return apiRequest<AdminUserReportsResponse>(
    `/api/v1/admin/reports/user/${encodeURIComponent(userId)}?${query}`,
  );
}

// Section: User Profile APIs — delete a user from User Management.
export function deleteAdminUser(userId: string) {
  return apiRequest<ApiMessageResponse & { success?: boolean }>(
    `/api/v1/admin/users/${encodeURIComponent(userId)}`,
    { method: "DELETE" },
  );
}

export function getAdminUserActivity(
  userId: string,
  { page = 1, limit = 20 }: { page?: number; limit?: number } = {},
) {
  const query = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });
  return apiRequest<AdminUserActivityResponse>(
    `/api/v1/admin/users/${encodeURIComponent(userId)}/activity?${query}`,
  );
}

// Section: Interest Manage APIs — list, create, edit, and delete interests.
export function getAdminInterests({
  page = 1,
  limit = 20,
}: { page?: number; limit?: number } = {}) {
  const query = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });
  return apiRequest<AdminInterestsResponse>(
    `/api/v1/admin/interests?${query.toString()}`,
  );
}

export function createAdminInterest(input: {
  title: string;
  isActive: boolean;
  categories: string[];
}) {
  return apiRequest<{ success: boolean; message?: string }>(
    "/api/v1/admin/interests",
    {
      method: "POST",
      body: JSON.stringify(input),
    },
  );
}

export function updateAdminInterest(
  id: string,
  input: {
    title: string;
    isActive: boolean;
    isDeleted?: boolean;
    categories: Array<{ _id?: string; name: string }>;
  },
) {
  return apiRequest<{ success: boolean; message?: string }>(
    `/api/v1/admin/interests/${encodeURIComponent(id)}`,
    {
      method: "PATCH",
      body: JSON.stringify(input),
    },
  );
}

export function deleteAdminInterest(id: string) {
  return apiRequest<ApiMessageResponse>(
    `/api/v1/admin/interests/${encodeURIComponent(id)}`,
    { method: "DELETE" },
  );
}

// Section: Admin Announcements APIs — list, create, resend, and reminder text.
export function getAdminNotifications({
  filter = "sent",
  page = 1,
  limit = 20,
}: { filter?: string; page?: number; limit?: number } = {}) {
  const query = new URLSearchParams({
    filter,
    page: String(page),
    limit: String(limit),
  });
  return apiRequest<AdminNotificationsResponse>(
    `/api/v1/admin/notifications?${query.toString()}`,
    {
      method: "GET",
    },
  );
}

export function createAdminNotification({
  title,
  message,
  attachment = "",
  userCategories,
  isScheduled = false,
  scheduledFor,
}: {
  title: string;
  message: string;
  attachment?: string;
  userCategories: string[];
  isScheduled?: boolean;
  scheduledFor?: string;
}) {
  return apiRequest<{
    success: boolean;
    message?: string;
    data?: AdminNotification;
  }>("/api/v1/admin/notifications", {
    method: "POST",
    body: JSON.stringify({
      title,
      message,
      attachment,
      userCategories,
      isScheduled,
      ...(scheduledFor ? { scheduledFor } : {}),
    }),
  });
}

export function resendAdminNotification(
  id: string,
  userCategories: string[],
) {
  const recipients = [...userCategories];
  return apiRequest<{ success: boolean; message?: string }>(
    `/api/v1/admin/notifications/${encodeURIComponent(id)}/resend`,
    {
      method: "POST",
      body: JSON.stringify({
        userCategories: recipients,
        categories: recipients,
        audience: recipients,
        ...(recipients.length === 1
          ? { userCategory: recipients[0], category: recipients[0] }
          : {}),
      }),
    },
  );
}

export type InactiveReminderMessage = {
  success: boolean;
  key: string;
  title: string;
  message: string;
};

export function getInactiveReminderMessage() {
  return apiRequest<InactiveReminderMessage>(
    "/api/v1/admin/notifications/inactive-reminder",
    {
      method: "GET",
    },
  );
}

export function updateInactiveReminderMessage(title: string, message: string) {
  return apiRequest<InactiveReminderMessage>(
    "/api/v1/admin/notifications/inactive-reminder",
    {
      method: "PATCH",
      body: JSON.stringify({ title, message }),
    },
  );
}

// Section: Header Notification Bell API — paginated alert feed.
export function getAdminAlerts({
  page = 1,
  limit = 20,
}: { page?: number; limit?: number } = {}) {
  const query = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });
  return apiRequest<AdminAlertsResponse>(
    `/api/v1/admin/alerts?${query.toString()}`,
  );
}

// Section: Entry Plan Management APIs — read and update the plan amount.
export function getAdminEntryPlan() {
  return apiRequest<AdminEntryPlanResponse>("/api/v1/admin/entry-plan");
}

export function updateAdminEntryPlan(amount: number) {
  return apiRequest<AdminEntryPlanResponse>("/api/v1/admin/entry-plan", {
    method: "PATCH",
    body: JSON.stringify({ amount }),
  });
}

// Section: Subscription APIs — joining bonus/referral management listing.
export function getJoiningManagement({
  page = 1,
  limit = 20,
  dateFilter,
  startDate,
  endDate,
}: {
  page?: number;
  limit?: number;
  dateFilter?: string;
  startDate?: string;
  endDate?: string;
} = {}) {
  const query = new URLSearchParams({ page: String(page), limit: String(limit) });
  if (dateFilter) query.set("dateFilter", dateFilter);
  if (startDate) query.set("startDate", startDate);
  if (endDate) query.set("endDate", endDate);
  return apiRequest<JoiningManagementResponse>(
    `/api/v1/admin/subscriptions/joining-management?${query.toString()}`,
  );
}
