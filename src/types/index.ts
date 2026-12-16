export interface AdminUser { id: string; name: string; email: string; gender: 'Female' | 'Male'; status: 'Active' | 'Pending' | 'Rejected'; joined: string }
export interface NavigationItem { label: string; path: string; icon: string }
