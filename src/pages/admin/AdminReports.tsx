import { useEffect, useState } from 'react';
import AdminLayout from '@/components/layouts/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { 
  BarChart3, 
  TrendingUp, 
  Download, 
  Calendar,
  Users,
  FileText,
  Activity,
  PieChart,
} from 'lucide-react';
import { getAdminDashboardStats, getAllProfiles, getAllPolicies } from '@/db/api';
import type { DashboardStats } from '@/types';
import { format } from 'date-fns';

export default function AdminReports() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [usersByRole, setUsersByRole] = useState({ admin: 0, institution: 0, student: 0 });
  const [policiesByStatus, setPoliciesByStatus] = useState({ active: 0, draft: 0, archived: 0 });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [statsData, profiles, policies] = await Promise.all([
        getAdminDashboardStats(),
        getAllProfiles(1000, 0),
        getAllPolicies(),
      ]);
      
      setStats(statsData);
      
      // Calculate users by role
      const roleCount = profiles.reduce((acc, profile) => {
        acc[profile.role] = (acc[profile.role] || 0) + 1;
        return acc;
      }, {} as any);
      setUsersByRole(roleCount);

      // Calculate policies by status
      const statusCount = policies.reduce((acc, policy) => {
        acc[policy.status] = (acc[policy.status] || 0) + 1;
        return acc;
      }, {} as any);
      setPoliciesByStatus(statusCount);
    } catch (error) {
      console.error('Failed to load reports data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleExport = (type: string) => {
    // Simulate export functionality
    const data = {
      generatedAt: new Date().toISOString(),
      stats,
      usersByRole,
      policiesByStatus,
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `system-report-${format(new Date(), 'yyyy-MM-dd')}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between animate-slide-down">
          <div>
            <h2 className="text-3xl font-bold tracking-tight">Reports & Analytics</h2>
            <p className="text-muted-foreground mt-2">
              Comprehensive system analytics and insights
            </p>
          </div>
          <Button 
            onClick={() => handleExport('full')}
            className="transition-all duration-300 hover:scale-105"
          >
            <Download className="mr-2 h-4 w-4" />
            Export Report
          </Button>
        </div>

        {/* Overview Stats */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card className="animate-scale-in" style={{ animationDelay: '0.1s' }}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Users</CardTitle>
              <div className="p-2 rounded-full bg-blue-50">
                <Users className="h-4 w-4 text-blue-600" />
              </div>
            </CardHeader>
            <CardContent>
              {loading ? (
                <Skeleton className="h-8 w-20 bg-muted" />
              ) : (
                <>
                  <div className="text-2xl font-bold">{stats?.totalUsers || 0}</div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Across all roles
                  </p>
                </>
              )}
            </CardContent>
          </Card>

          <Card className="animate-scale-in" style={{ animationDelay: '0.2s' }}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Policies</CardTitle>
              <div className="p-2 rounded-full bg-green-50">
                <FileText className="h-4 w-4 text-green-600" />
              </div>
            </CardHeader>
            <CardContent>
              {loading ? (
                <Skeleton className="h-8 w-20 bg-muted" />
              ) : (
                <>
                  <div className="text-2xl font-bold">{stats?.activePolicies || 0}</div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Currently enforced
                  </p>
                </>
              )}
            </CardContent>
          </Card>

          <Card className="animate-scale-in" style={{ animationDelay: '0.3s' }}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Access Events</CardTitle>
              <div className="p-2 rounded-full bg-purple-50">
                <Activity className="h-4 w-4 text-purple-600" />
              </div>
            </CardHeader>
            <CardContent>
              {loading ? (
                <Skeleton className="h-8 w-20 bg-muted" />
              ) : (
                <>
                  <div className="text-2xl font-bold">{stats?.recentAccessEvents || 0}</div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Last 30 days
                  </p>
                </>
              )}
            </CardContent>
          </Card>

          <Card className="animate-scale-in" style={{ animationDelay: '0.4s' }}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Report Date</CardTitle>
              <div className="p-2 rounded-full bg-orange-50">
                <Calendar className="h-4 w-4 text-orange-600" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-lg font-bold">
                {format(new Date(), 'MMM dd, yyyy')}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {format(new Date(), 'HH:mm:ss')}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Detailed Analytics */}
        <div className="grid gap-4 md:grid-cols-2">
          <Card className="animate-slide-up" style={{ animationDelay: '0.5s' }}>
            <CardHeader>
              <CardTitle className="flex items-center">
                <PieChart className="h-5 w-5 mr-2" />
                Users by Role
              </CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="space-y-4">
                  {[...Array(3)].map((_, i) => (
                    <Skeleton key={i} className="h-12 w-full bg-muted" />
                  ))}
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 rounded-lg bg-blue-50 hover:bg-blue-100 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold">
                        A
                      </div>
                      <div>
                        <p className="font-medium">Administrators</p>
                        <p className="text-sm text-muted-foreground">System admins</p>
                      </div>
                    </div>
                    <div className="text-2xl font-bold text-blue-600">
                      {usersByRole.admin || 0}
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-4 rounded-lg bg-green-50 hover:bg-green-100 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-green-600 flex items-center justify-center text-white font-bold">
                        T
                      </div>
                      <div>
                        <p className="font-medium">Teachers/Institutions</p>
                        <p className="text-sm text-muted-foreground">Policy managers</p>
                      </div>
                    </div>
                    <div className="text-2xl font-bold text-green-600">
                      {usersByRole.institution || 0}
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-4 rounded-lg bg-purple-50 hover:bg-purple-100 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-purple-600 flex items-center justify-center text-white font-bold">
                        S
                      </div>
                      <div>
                        <p className="font-medium">Students</p>
                        <p className="text-sm text-muted-foreground">Resource users</p>
                      </div>
                    </div>
                    <div className="text-2xl font-bold text-purple-600">
                      {usersByRole.student || 0}
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="animate-slide-up" style={{ animationDelay: '0.6s' }}>
            <CardHeader>
              <CardTitle className="flex items-center">
                <BarChart3 className="h-5 w-5 mr-2" />
                Policies by Status
              </CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="space-y-4">
                  {[...Array(3)].map((_, i) => (
                    <Skeleton key={i} className="h-12 w-full bg-muted" />
                  ))}
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Active</span>
                      <span className="text-sm font-bold text-green-600">
                        {policiesByStatus.active || 0}
                      </span>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-green-600 transition-all duration-500"
                        style={{ 
                          width: `${((policiesByStatus.active || 0) / Math.max(1, Object.values(policiesByStatus).reduce((a, b) => a + b, 0))) * 100}%` 
                        }}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Draft</span>
                      <span className="text-sm font-bold text-orange-600">
                        {policiesByStatus.draft || 0}
                      </span>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-orange-600 transition-all duration-500"
                        style={{ 
                          width: `${((policiesByStatus.draft || 0) / Math.max(1, Object.values(policiesByStatus).reduce((a, b) => a + b, 0))) * 100}%` 
                        }}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Archived</span>
                      <span className="text-sm font-bold text-gray-600">
                        {policiesByStatus.archived || 0}
                      </span>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-gray-600 transition-all duration-500"
                        style={{ 
                          width: `${((policiesByStatus.archived || 0) / Math.max(1, Object.values(policiesByStatus).reduce((a, b) => a + b, 0))) * 100}%` 
                        }}
                      />
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Export Options */}
        <Card className="animate-slide-up" style={{ animationDelay: '0.7s' }}>
          <CardHeader>
            <CardTitle>Export Options</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-3">
              <Button 
                variant="outline" 
                className="h-auto p-4 flex flex-col items-center gap-2 transition-all duration-300 hover:scale-105"
                onClick={() => handleExport('users')}
              >
                <Users className="h-8 w-8 text-primary" />
                <span className="font-medium">Export Users</span>
                <span className="text-xs text-muted-foreground">Download user list</span>
              </Button>

              <Button 
                variant="outline" 
                className="h-auto p-4 flex flex-col items-center gap-2 transition-all duration-300 hover:scale-105"
                onClick={() => handleExport('policies')}
              >
                <FileText className="h-8 w-8 text-primary" />
                <span className="font-medium">Export Policies</span>
                <span className="text-xs text-muted-foreground">Download policy data</span>
              </Button>

              <Button 
                variant="outline" 
                className="h-auto p-4 flex flex-col items-center gap-2 transition-all duration-300 hover:scale-105"
                onClick={() => handleExport('activity')}
              >
                <Activity className="h-8 w-8 text-primary" />
                <span className="font-medium">Export Activity</span>
                <span className="text-xs text-muted-foreground">Download access logs</span>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
