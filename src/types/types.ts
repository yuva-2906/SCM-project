// User and Authentication Types
export type UserRole = 'admin' | 'institution' | 'student';

export interface Profile {
  id: string;
  email: string;
  username: string;
  full_name?: string;
  role: UserRole;
  institution_id?: string;
  status: string;
  failed_login_attempts: number;
  account_locked_until?: string;
  created_at: string;
  updated_at: string;
}

// Institution Types
export interface Institution {
  id: string;
  name: string;
  description?: string;
  created_at: string;
  updated_at: string;
}

// Policy Types
export type PolicyStatus = 'draft' | 'active' | 'archived';
export type PermissionLevel = 'view' | 'download' | 'restricted';

export interface Policy {
  id: string;
  name: string;
  description?: string;
  institution_id: string;
  status: PolicyStatus;
  effective_date?: string;
  expiry_date?: string;
  created_by: string;
  created_at: string;
  updated_at: string;
  version: number;
}

export interface PolicyRule {
  id: string;
  policy_id: string;
  resource_category: string;
  permission_level: PermissionLevel;
  created_at: string;
}

export interface PolicyVersion {
  id: string;
  policy_id: string;
  version: number;
  name: string;
  description?: string;
  status: PolicyStatus;
  rules: PolicyRule[];
  changed_by: string;
  created_at: string;
}

export interface PolicyWithRules extends Policy {
  rules: PolicyRule[];
  institution?: Institution;
  student_count?: number;
}

// Resource Types
export type ResourceType = 'article' | 'video' | 'document';

export interface Resource {
  id: string;
  title: string;
  category: string;
  type: ResourceType;
  description?: string;
  content_url?: string;
  thumbnail_url?: string;
  created_at: string;
  updated_at: string;
}

// Student Policy Assignment
export interface StudentPolicy {
  id: string;
  student_id: string;
  policy_id: string;
  assigned_at: string;
  archived_at?: string;
}

// Access Log Types
export interface AccessLog {
  id: string;
  student_id: string;
  resource_id: string;
  policy_id?: string;
  action: string;
  accessed_at: string;
}

// AI Recommendation Types
export interface AIRecommendation {
  id: string;
  institution_id: string;
  title: string;
  summary: string;
  affected_categories: string[];
  predicted_impact?: string;
  confidence_score: number;
  recommended_rules: PolicyRule[];
  status: string;
  applied_at?: string;
  dismissed_at?: string;
  created_at: string;
}

// Notification Types
export type NotificationType = 
  | 'policy_created' 
  | 'policy_updated' 
  | 'policy_deleted' 
  | 'policy_status_changed' 
  | 'ai_recommendation' 
  | 'system_alert';

export interface Notification {
  id: string;
  user_id: string;
  type: NotificationType;
  title: string;
  message: string;
  related_id?: string;
  is_read: boolean;
  created_at: string;
}

// System Settings Types
export interface SystemSetting {
  id: string;
  key: string;
  value: string;
  description?: string;
  updated_at: string;
}

// Dashboard Statistics Types
export interface DashboardStats {
  totalUsers?: number;
  activePolicies?: number;
  recentAccessEvents?: number;
  systemAlerts?: number;
  totalStudents?: number;
  resourceAccessCount?: number;
  pendingRecommendations?: number;
  accessibleCategories?: number;
  recentAccessHistory?: number;
}

// Chart Data Types
export interface ChartDataPoint {
  date: string;
  value: number;
  category?: string;
}

// Form Types
export interface CreateUserForm {
  username: string;
  email: string;
  full_name?: string;
  role: UserRole;
  institution_id?: string;
  password: string;
}

export interface CreatePolicyForm {
  name: string;
  description?: string;
  institution_id: string;
  status: PolicyStatus;
  effective_date?: string;
  expiry_date?: string;
  rules: {
    resource_category: string;
    permission_level: PermissionLevel;
  }[];
}

export interface UpdateSystemSettingsForm {
  session_timeout_minutes: string;
  password_min_length: string;
  max_failed_login_attempts: string;
  account_lockout_duration_minutes: string;
}
