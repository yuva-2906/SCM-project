import { supabase } from './supabase';
import type {
  Profile,
  Institution,
  Policy,
  PolicyRule,
  PolicyVersion,
  PolicyWithRules,
  Resource,
  StudentPolicy,
  AccessLog,
  AIRecommendation,
  Notification,
  SystemSetting,
  CreatePolicyForm,
  UserRole,
  PolicyStatus,
} from '@/types';

// ============= Profile APIs =============
export async function getProfile(userId: string) {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle();
  
  if (error) throw error;
  return data as Profile | null;
}

export async function getAllProfiles(limit = 50, offset = 0) {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1);
  
  if (error) throw error;
  return Array.isArray(data) ? data : [];
}

export async function updateProfile(userId: string, updates: Partial<Profile>) {
  const { data, error } = await supabase
    .from('profiles')
    .update(updates)
    .eq('id', userId)
    .select()
    .maybeSingle();
  
  if (error) throw error;
  return data as Profile;
}

export async function updateUserRole(userId: string, role: UserRole, institutionId?: string) {
  const updates: Partial<Profile> = { role };
  if (institutionId) {
    updates.institution_id = institutionId;
  }
  return updateProfile(userId, updates);
}

export async function deactivateUser(userId: string) {
  return updateProfile(userId, { status: 'inactive' });
}

export async function activateUser(userId: string) {
  return updateProfile(userId, { status: 'active' });
}

// ============= Institution APIs =============
export async function getAllInstitutions() {
  const { data, error } = await supabase
    .from('institutions')
    .select('*')
    .order('name', { ascending: true });
  
  if (error) throw error;
  return Array.isArray(data) ? data : [];
}

export async function getInstitution(institutionId: string) {
  const { data, error } = await supabase
    .from('institutions')
    .select('*')
    .eq('id', institutionId)
    .maybeSingle();
  
  if (error) throw error;
  return data as Institution | null;
}

export async function createInstitution(institution: { name: string; description?: string }) {
  const { data, error } = await supabase
    .from('institutions')
    .insert({
      name: institution.name,
      description: institution.description || null,
    })
    .select()
    .maybeSingle();
  
  if (error) throw error;
  return data as Institution;
}

export async function updateInstitution(institutionId: string, updates: { name?: string; description?: string }) {
  const { data, error } = await supabase
    .from('institutions')
    .update(updates)
    .eq('id', institutionId)
    .select()
    .maybeSingle();
  
  if (error) throw error;
  return data as Institution;
}

export async function deleteInstitution(institutionId: string) {
  const { error } = await supabase
    .from('institutions')
    .delete()
    .eq('id', institutionId);
  
  if (error) throw error;
}


// ============= Policy APIs =============
export async function getAllPolicies(limit = 50, offset = 0) {
  const { data, error } = await supabase
    .from('policies')
    .select(`
      *,
      institution:institutions(*)
    `)
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1);
  
  if (error) throw error;
  return Array.isArray(data) ? data : [];
}

export async function getPoliciesByInstitution(institutionId: string, limit = 50, offset = 0) {
  const { data, error } = await supabase
    .from('policies')
    .select('*')
    .eq('institution_id', institutionId)
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1);
  
  if (error) throw error;
  return Array.isArray(data) ? data : [];
}

export async function getPolicy(policyId: string) {
  const { data, error } = await supabase
    .from('policies')
    .select(`
      *,
      rules:policy_rules(*),
      institution:institutions(*)
    `)
    .eq('id', policyId)
    .maybeSingle();
  
  if (error) throw error;
  return data as PolicyWithRules | null;
}

export async function createPolicy(policyData: CreatePolicyForm, createdBy: string) {
  const { rules, ...policyInfo } = policyData;
  
  // Insert policy
  const { data: policy, error: policyError } = await supabase
    .from('policies')
    .insert({
      ...policyInfo,
      created_by: createdBy,
    })
    .select()
    .maybeSingle();
  
  if (policyError) throw policyError;
  if (!policy) throw new Error('Failed to create policy');
  
  // Insert rules
  if (rules && rules.length > 0) {
    const rulesData = rules.map(rule => ({
      policy_id: policy.id,
      resource_category: rule.resource_category,
      permission_level: rule.permission_level,
    }));
    
    const { error: rulesError } = await supabase
      .from('policy_rules')
      .insert(rulesData);
    
    if (rulesError) throw rulesError;
  }
  
  return policy as Policy;
}

export async function updatePolicy(policyId: string, updates: Partial<Policy>) {
  const { data, error } = await supabase
    .from('policies')
    .update(updates)
    .eq('id', policyId)
    .select()
    .maybeSingle();
  
  if (error) throw error;
  return data as Policy;
}

export async function updatePolicyStatus(policyId: string, status: PolicyStatus) {
  return updatePolicy(policyId, { status });
}

export async function deletePolicy(policyId: string) {
  const { error } = await supabase
    .from('policies')
    .delete()
    .eq('id', policyId);
  
  if (error) throw error;
}

export async function getPolicyRules(policyId: string) {
  const { data, error } = await supabase
    .from('policy_rules')
    .select('*')
    .eq('policy_id', policyId)
    .order('created_at', { ascending: true });
  
  if (error) throw error;
  return Array.isArray(data) ? data : [];
}

export async function updatePolicyRules(policyId: string, rules: { resource_category: string; permission_level: string }[]) {
  // Delete existing rules
  await supabase
    .from('policy_rules')
    .delete()
    .eq('policy_id', policyId);
  
  // Insert new rules
  if (rules.length > 0) {
    const rulesData = rules.map(rule => ({
      policy_id: policyId,
      resource_category: rule.resource_category,
      permission_level: rule.permission_level,
    }));
    
    const { error } = await supabase
      .from('policy_rules')
      .insert(rulesData);
    
    if (error) throw error;
  }
}

export async function getPolicyVersions(policyId: string) {
  const { data, error } = await supabase
    .from('policy_versions')
    .select('*')
    .eq('policy_id', policyId)
    .order('version', { ascending: false });
  
  if (error) throw error;
  return Array.isArray(data) ? data : [];
}

// ============= Resource APIs =============
export async function getAllResources(limit = 50, offset = 0) {
  const { data, error } = await supabase
    .from('resources')
    .select('*')
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1);
  
  if (error) throw error;
  return Array.isArray(data) ? data : [];
}

export async function getResource(resourceId: string) {
  const { data, error } = await supabase
    .from('resources')
    .select('*')
    .eq('id', resourceId)
    .maybeSingle();
  
  if (error) throw error;
  return data as Resource | null;
}

export async function getResourcesForStudent(studentId: string) {
  // Get student's active policy
  const { data: studentPolicy, error: spError } = await supabase
    .from('student_policies')
    .select('policy_id')
    .eq('student_id', studentId)
    .is('archived_at', null)
    .maybeSingle();
  
  if (spError) throw spError;
  if (!studentPolicy) return [];
  
  // Get policy rules
  const rules = await getPolicyRules(studentPolicy.policy_id);
  
  // Get allowed categories
  const allowedCategories = rules
    .filter(rule => rule.permission_level !== 'restricted')
    .map(rule => rule.resource_category);
  
  if (allowedCategories.length === 0) return [];
  
  // Get resources in allowed categories
  const { data, error } = await supabase
    .from('resources')
    .select('*')
    .in('category', allowedCategories)
    .order('created_at', { ascending: false });
  
  if (error) throw error;
  return Array.isArray(data) ? data : [];
}

// ============= Student Policy APIs =============
export async function getStudentActivePolicy(studentId: string) {
  const { data, error } = await supabase
    .from('student_policies')
    .select(`
      *,
      policy:policies(*)
    `)
    .eq('student_id', studentId)
    .is('archived_at', null)
    .maybeSingle();
  
  if (error) throw error;
  return data;
}

export async function assignPolicyToStudent(studentId: string, policyId: string) {
  // Archive existing active policy
  await supabase
    .from('student_policies')
    .update({ archived_at: new Date().toISOString() })
    .eq('student_id', studentId)
    .is('archived_at', null);
  
  // Assign new policy
  const { data, error } = await supabase
    .from('student_policies')
    .insert({
      student_id: studentId,
      policy_id: policyId,
    })
    .select()
    .maybeSingle();
  
  if (error) throw error;
  return data as StudentPolicy;
}

// ============= Access Log APIs =============
export async function logResourceAccess(studentId: string, resourceId: string, action: string, policyId?: string) {
  const { error } = await supabase
    .from('access_logs')
    .insert({
      student_id: studentId,
      resource_id: resourceId,
      action,
      policy_id: policyId || null,
    });
  
  if (error) throw error;
}

export async function getAccessLogs(filters: {
  studentId?: string;
  institutionId?: string;
  startDate?: string;
  endDate?: string;
  limit?: number;
  offset?: number;
}) {
  let query = supabase
    .from('access_logs')
    .select(`
      *,
      student:profiles!access_logs_student_id_fkey(username, full_name, institution_id),
      resource:resources(title, category, type)
    `)
    .order('accessed_at', { ascending: false });
  
  if (filters.studentId) {
    query = query.eq('student_id', filters.studentId);
  }
  
  if (filters.startDate) {
    query = query.gte('accessed_at', filters.startDate);
  }
  
  if (filters.endDate) {
    query = query.lte('accessed_at', filters.endDate);
  }
  
  const limit = filters.limit || 50;
  const offset = filters.offset || 0;
  query = query.range(offset, offset + limit - 1);
  
  const { data, error } = await query;
  
  if (error) throw error;
  return Array.isArray(data) ? data : [];
}

// ============= AI Recommendation APIs =============
export async function getAIRecommendations(institutionId: string) {
  const { data, error } = await supabase
    .from('ai_recommendations')
    .select('*')
    .eq('institution_id', institutionId)
    .is('dismissed_at', null)
    .is('applied_at', null)
    .order('created_at', { ascending: false });
  
  if (error) throw error;
  return Array.isArray(data) ? data : [];
}

export async function applyAIRecommendation(recommendationId: string) {
  const { data, error } = await supabase
    .from('ai_recommendations')
    .update({ applied_at: new Date().toISOString() })
    .eq('id', recommendationId)
    .select()
    .maybeSingle();
  
  if (error) throw error;
  return data as AIRecommendation;
}

export async function dismissAIRecommendation(recommendationId: string) {
  const { data, error } = await supabase
    .from('ai_recommendations')
    .update({ dismissed_at: new Date().toISOString() })
    .eq('id', recommendationId)
    .select()
    .maybeSingle();
  
  if (error) throw error;
  return data as AIRecommendation;
}

// ============= Notification APIs =============
export async function getNotifications(userId: string, limit = 50, offset = 0) {
  const { data, error } = await supabase
    .from('notifications')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1);
  
  if (error) throw error;
  return Array.isArray(data) ? data : [];
}

export async function getUnreadNotificationCount(userId: string) {
  const { count, error } = await supabase
    .from('notifications')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', userId)
    .eq('is_read', false);
  
  if (error) throw error;
  return count || 0;
}

export async function markNotificationAsRead(notificationId: string) {
  const { error } = await supabase
    .from('notifications')
    .update({ is_read: true })
    .eq('id', notificationId);
  
  if (error) throw error;
}

export async function markAllNotificationsAsRead(userId: string) {
  const { error } = await supabase
    .from('notifications')
    .update({ is_read: true })
    .eq('user_id', userId)
    .eq('is_read', false);
  
  if (error) throw error;
}

export async function createNotification(notification: {
  user_id: string;
  type: string;
  title: string;
  message: string;
  related_id?: string;
}) {
  const { error } = await supabase
    .from('notifications')
    .insert(notification);
  
  if (error) throw error;
}

// ============= System Settings APIs =============
export async function getSystemSettings() {
  const { data, error } = await supabase
    .from('system_settings')
    .select('*')
    .order('key', { ascending: true });
  
  if (error) throw error;
  return Array.isArray(data) ? data : [];
}

export async function updateSystemSetting(key: string, value: string) {
  const { error } = await supabase
    .from('system_settings')
    .update({ value, updated_at: new Date().toISOString() })
    .eq('key', key);
  
  if (error) throw error;
}

// ============= Dashboard Statistics APIs =============
export async function getAdminDashboardStats() {
  const [usersCount, policiesCount, logsCount] = await Promise.all([
    supabase.from('profiles').select('*', { count: 'exact', head: true }),
    supabase.from('policies').select('*', { count: 'exact', head: true }).eq('status', 'active'),
    supabase.from('access_logs').select('*', { count: 'exact', head: true }),
  ]);
  
  return {
    totalUsers: usersCount.count || 0,
    activePolicies: policiesCount.count || 0,
    recentAccessEvents: logsCount.count || 0,
    systemAlerts: 0,
  };
}

export async function getInstitutionDashboardStats(institutionId: string) {
  const [policiesCount, studentsCount, logsCount, recommendationsCount] = await Promise.all([
    supabase.from('policies').select('*', { count: 'exact', head: true }).eq('institution_id', institutionId).eq('status', 'active'),
    supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('institution_id', institutionId).eq('role', 'student'),
    supabase.from('access_logs').select('*', { count: 'exact', head: true }),
    supabase.from('ai_recommendations').select('*', { count: 'exact', head: true }).eq('institution_id', institutionId).is('applied_at', null).is('dismissed_at', null),
  ]);
  
  return {
    activePolicies: policiesCount.count || 0,
    totalStudents: studentsCount.count || 0,
    resourceAccessCount: logsCount.count || 0,
    pendingRecommendations: recommendationsCount.count || 0,
  };
}

export async function getStudentDashboardStats(studentId: string) {
  const policy = await getStudentActivePolicy(studentId);
  const rules = policy ? await getPolicyRules(policy.policy_id) : [];
  const allowedCategories = rules.filter(r => r.permission_level !== 'restricted').length;
  
  const { count } = await supabase
    .from('access_logs')
    .select('*', { count: 'exact', head: true })
    .eq('student_id', studentId);
  
  return {
    accessibleCategories: allowedCategories,
    recentAccessHistory: count || 0,
    activePolicyName: policy?.policy?.name || 'No active policy',
  };
}
