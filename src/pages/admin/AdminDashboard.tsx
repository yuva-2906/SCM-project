import { useEffect, useState } from 'react';
import AdminLayout from '@/components/layouts/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Users, FileText, Activity, AlertTriangle, TrendingUp, Clock } from 'lucide-react';
import { getAdminDashboardStats, getAccessLogs } from '@/db/api';
import type { DashboardStats, AccessLog } from '@/types';
import { format } from 'date-fns';

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentLogs, setRecentLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [statsData, logsData] = await Promise.all([
        getAdminDashboardStats(),
        getAccessLogs({ limit: 10 }),
      ]);
      setStats(statsData);
      setRecentLogs(logsData);
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    {
      title: 'Total Users',
      value: stats?.totalUsers || 0,
      icon: Users,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
      trend: '+12%',
      delay: '0s',
    },
    {
      title: 'Active Policies',
      value: stats?.activePolicies || 0,
      icon: FileText,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
      trend: '+8%',
      delay: '0.1s',
    },
    {
      title: 'Access Events',
      value: stats?.recentAccessEvents || 0,
      icon: Activity,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
      trend: '+23%',
      delay: '0.2s',
    },
    {
      title: 'System Alerts',
      value: stats?.systemAlerts || 0,
      icon: AlertTriangle,
      color: 'text-orange-600',
      bgColor: 'bg-orange-50',
      trend: '-5%',
      delay: '0.3s',
    },
  ];

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="animate-slide-down">
          <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
          <p className="text-muted-foreground mt-2">
            Welcome back! Here's an overview of your system.
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {statCards.map((stat) => (
            <Card 
              key={stat.title}
              className="animate-scale-in hover:shadow-lg transition-all duration-300 hover:-translate-y-1 cursor-pointer"
              style={{ animationDelay: stat.delay }}
            >
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  {stat.title}
                </CardTitle>
                <div className={`p-2 rounded-full ${stat.bgColor}`}>
                  <stat.icon className={`h-4 w-4 ${stat.color}`} />
                </div>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <Skeleton className="h-8 w-20 bg-muted" />
                ) : (
                  <>
                    <div className="text-2xl font-bold">{stat.value}</div>
                    <div className="flex items-center text-xs text-muted-foreground mt-1">
                      <TrendingUp className="h-3 w-3 mr-1 text-green-600" />
                      <span className="text-green-600">{stat.trend}</span>
                      <span className="ml-1">from last month</span>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Recent Activity */}
        <Card className="animate-slide-up" style={{ animationDelay: '0.4s' }}>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Clock className="h-5 w-5 mr-2" />
              Recent Activity
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-2">
                {[...Array(5)].map((_, i) => (
                  <Skeleton key={i} className="h-12 w-full bg-muted" />
                ))}
              </div>
            ) : recentLogs.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">
                No recent activity
              </p>
            ) : (
              <div className="space-y-4">
                {recentLogs.map((log: any, index) => (
                  <div
                    key={log.id}
                    className="flex items-start space-x-4 p-3 rounded-lg hover:bg-muted/50 transition-all duration-300 animate-slide-up"
                    style={{ animationDelay: `${0.5 + index * 0.05}s` }}
                  >
                    <div className="p-2 rounded-full bg-primary/10">
                      <Activity className="h-4 w-4 text-primary" />
                    </div>
                    <div className="flex-1 space-y-1">
                      <p className="text-sm font-medium">
                        {log.student?.username || 'Unknown'} accessed {log.resource?.title || 'Unknown Resource'}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {log.resource?.category} • {log.action} • {format(new Date(log.accessed_at), 'MMM d, HH:mm')}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card className="animate-slide-up" style={{ animationDelay: '0.5s' }}>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-3">
              <button className="p-4 rounded-lg border-2 border-dashed border-border hover:border-primary hover:bg-primary/5 transition-all duration-300 hover:scale-105">
                <Users className="h-8 w-8 text-primary mx-auto mb-2" />
                <p className="text-sm font-medium">Create User</p>
              </button>
              <button className="p-4 rounded-lg border-2 border-dashed border-border hover:border-primary hover:bg-primary/5 transition-all duration-300 hover:scale-105">
                <FileText className="h-8 w-8 text-primary mx-auto mb-2" />
                <p className="text-sm font-medium">New Policy</p>
              </button>
              <button className="p-4 rounded-lg border-2 border-dashed border-border hover:border-primary hover:bg-primary/5 transition-all duration-300 hover:scale-105">
                <Activity className="h-8 w-8 text-primary mx-auto mb-2" />
                <p className="text-sm font-medium">View Reports</p>
              </button>
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
