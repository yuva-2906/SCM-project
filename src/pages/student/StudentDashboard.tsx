import { useEffect, useState } from 'react';
import StudentLayout from '@/components/layouts/StudentLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { BookOpen, Activity, FileText } from 'lucide-react';
import { getStudentDashboardStats, getStudentActivePolicy } from '@/db/api';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';

export default function StudentDashboard() {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState<any>(null);
  const [activePolicy, setActivePolicy] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (profile?.id) {
      loadData();
    }
  }, [profile?.id]);

  const loadData = async () => {
    if (!profile?.id) return;
    try {
      const [statsData, policyData] = await Promise.all([
        getStudentDashboardStats(profile.id),
        getStudentActivePolicy(profile.id),
      ]);
      setStats(statsData);
      setActivePolicy(policyData);
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    {
      title: 'Accessible Categories',
      value: stats?.accessibleCategories || 0,
      icon: BookOpen,
      color: 'text-primary',
    },
    {
      title: 'Access History',
      value: stats?.recentAccessHistory || 0,
      icon: Activity,
      color: 'text-secondary',
    },
  ];

  return (
    <StudentLayout>
      <div className="space-y-6">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
          <p className="text-muted-foreground">
            Welcome to your learning portal
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-4 md:grid-cols-2">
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

        {/* Active Policy */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Active Policy
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <Skeleton className="h-16 w-full bg-muted" />
            ) : activePolicy ? (
              <div className="space-y-2">
                <p className="font-medium">{activePolicy.policy?.name}</p>
                <p className="text-sm text-muted-foreground">
                  {activePolicy.policy?.description || 'No description available'}
                </p>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                No active policy assigned to your account
              </p>
            )}
          </CardContent>
        </Card>

        {/* Quick Access */}
        <Card>
          <CardHeader>
            <CardTitle>Quick Access</CardTitle>
          </CardHeader>
          <CardContent>
            <Button
              className="w-full h-24"
              onClick={() => navigate('/student/resources')}
            >
              <div className="flex flex-col items-center gap-2">
                <BookOpen className="h-6 w-6" />
                <span>Browse Resource Library</span>
              </div>
            </Button>
          </CardContent>
        </Card>
      </div>
    </StudentLayout>
  );
}
