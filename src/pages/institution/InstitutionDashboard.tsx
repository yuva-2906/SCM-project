import { useEffect, useState } from 'react';
import InstitutionLayout from '@/components/layouts/InstitutionLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { FileText, Users, Activity, Lightbulb, Plus } from 'lucide-react';
import { getInstitutionDashboardStats } from '@/db/api';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import type { DashboardStats } from '@/types';

export default function InstitutionDashboard() {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (profile?.institution_id) {
      loadData();
    }
  }, [profile?.institution_id]);

  const loadData = async () => {
    if (!profile?.institution_id) return;
    try {
      const statsData = await getInstitutionDashboardStats(profile.institution_id);
      setStats(statsData);
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    {
      title: 'Active Policies',
      value: stats?.activePolicies || 0,
      icon: FileText,
      color: 'text-primary',
    },
    {
      title: 'Total Students',
      value: stats?.totalStudents || 0,
      icon: Users,
      color: 'text-secondary',
    },
    {
      title: 'Resource Access',
      value: stats?.resourceAccessCount || 0,
      icon: Activity,
      color: 'text-info',
    },
    {
      title: 'AI Recommendations',
      value: stats?.pendingRecommendations || 0,
      icon: Lightbulb,
      color: 'text-warning',
    },
  ];

  return (
    <InstitutionLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
            <p className="text-muted-foreground">
              Overview of your institution's activity
            </p>
          </div>
          <div className="flex gap-2">
            <Button onClick={() => navigate('/institution/policies')}>
              <Plus className="mr-2 h-4 w-4" />
              Create Policy
            </Button>
            <Button variant="outline" onClick={() => navigate('/institution/recommendations')}>
              View Recommendations
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {statCards.map((stat) => (
            <Card key={stat.title}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  {stat.title}
                </CardTitle>
                <stat.icon className={`h-4 w-4 ${stat.color}`} />
              </CardHeader>
              <CardContent>
                {loading ? (
                  <Skeleton className="h-8 w-20 bg-muted" />
                ) : (
                  <div className="text-2xl font-bold">{stat.value}</div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2">
              <Button
                variant="outline"
                className="h-24 flex flex-col items-center justify-center gap-2"
                onClick={() => navigate('/institution/policies')}
              >
                <FileText className="h-6 w-6" />
                <span>Manage Policies</span>
              </Button>
              <Button
                variant="outline"
                className="h-24 flex flex-col items-center justify-center gap-2"
                onClick={() => navigate('/institution/recommendations')}
              >
                <Lightbulb className="h-6 w-6" />
                <span>View AI Recommendations</span>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </InstitutionLayout>
  );
}
