import { useEffect, useState } from 'react';
import StudentLayout from '@/components/layouts/StudentLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { 
  TrendingUp, 
  BookOpen, 
  Award, 
  Target,
  Calendar,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { getAccessLogs } from '@/db/api';
import { format } from 'date-fns';

export default function StudentProgress() {
  const { profile } = useAuth();
  const [loading, setLoading] = useState(true);
  const [accessLogs, setAccessLogs] = useState<any[]>([]);
  const [stats, setStats] = useState({
    totalAccessed: 0,
    thisWeek: 0,
    thisMonth: 0,
    completionRate: 0,
  });

  useEffect(() => {
    loadProgress();
  }, [profile?.id]);

  const loadProgress = async () => {
    if (!profile?.id) return;
    
    try {
      const logs = await getAccessLogs({ studentId: profile.id, limit: 100 });
      setAccessLogs(logs);
      
      // Calculate stats
      const now = new Date();
      const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      
      const thisWeekCount = logs.filter((log: any) => 
        new Date(log.accessed_at) >= weekAgo
      ).length;
      
      const thisMonthCount = logs.filter((log: any) => 
        new Date(log.accessed_at) >= monthAgo
      ).length;
      
      setStats({
        totalAccessed: logs.length,
        thisWeek: thisWeekCount,
        thisMonth: thisMonthCount,
        completionRate: Math.min(100, (logs.length / 50) * 100), // Assume 50 resources target
      });
    } catch (error) {
      console.error('Failed to load progress:', error);
    } finally {
      setLoading(false);
    }
  };

  const achievements = [
    { 
      title: 'First Steps', 
      description: 'Accessed your first resource', 
      earned: stats.totalAccessed >= 1,
      icon: BookOpen,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
    },
    { 
      title: 'Active Learner', 
      description: 'Accessed 10 resources', 
      earned: stats.totalAccessed >= 10,
      icon: TrendingUp,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
    },
    { 
      title: 'Dedicated Student', 
      description: 'Accessed 25 resources', 
      earned: stats.totalAccessed >= 25,
      icon: Target,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
    },
    { 
      title: 'Master Scholar', 
      description: 'Accessed 50 resources', 
      earned: stats.totalAccessed >= 50,
      icon: Award,
      color: 'text-orange-600',
      bgColor: 'bg-orange-50',
    },
  ];

  return (
    <StudentLayout>
      <div className="space-y-6">
        <div className="animate-slide-down">
          <h2 className="text-3xl font-bold tracking-tight">My Progress</h2>
          <p className="text-muted-foreground mt-2">
            Track your learning journey and achievements
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card className="animate-scale-in" style={{ animationDelay: '0.1s' }}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Resources</CardTitle>
              <div className="p-2 rounded-full bg-blue-50">
                <BookOpen className="h-4 w-4 text-blue-600" />
              </div>
            </CardHeader>
            <CardContent>
              {loading ? (
                <Skeleton className="h-8 w-20 bg-muted" />
              ) : (
                <>
                  <div className="text-2xl font-bold">{stats.totalAccessed}</div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Resources accessed
                  </p>
                </>
              )}
            </CardContent>
          </Card>

          <Card className="animate-scale-in" style={{ animationDelay: '0.2s' }}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">This Week</CardTitle>
              <div className="p-2 rounded-full bg-green-50">
                <Calendar className="h-4 w-4 text-green-600" />
              </div>
            </CardHeader>
            <CardContent>
              {loading ? (
                <Skeleton className="h-8 w-20 bg-muted" />
              ) : (
                <>
                  <div className="text-2xl font-bold">{stats.thisWeek}</div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Last 7 days
                  </p>
                </>
              )}
            </CardContent>
          </Card>

          <Card className="animate-scale-in" style={{ animationDelay: '0.3s' }}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">This Month</CardTitle>
              <div className="p-2 rounded-full bg-purple-50">
                <TrendingUp className="h-4 w-4 text-purple-600" />
              </div>
            </CardHeader>
            <CardContent>
              {loading ? (
                <Skeleton className="h-8 w-20 bg-muted" />
              ) : (
                <>
                  <div className="text-2xl font-bold">{stats.thisMonth}</div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Last 30 days
                  </p>
                </>
              )}
            </CardContent>
          </Card>

          <Card className="animate-scale-in" style={{ animationDelay: '0.4s' }}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Completion</CardTitle>
              <div className="p-2 rounded-full bg-orange-50">
                <Target className="h-4 w-4 text-orange-600" />
              </div>
            </CardHeader>
            <CardContent>
              {loading ? (
                <Skeleton className="h-8 w-20 bg-muted" />
              ) : (
                <>
                  <div className="text-2xl font-bold">{Math.round(stats.completionRate)}%</div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Of target goal
                  </p>
                </>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Progress Overview */}
        <Card className="animate-slide-up" style={{ animationDelay: '0.5s' }}>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Target className="h-5 w-5 mr-2" />
              Learning Progress
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Overall Progress</span>
                <span className="text-sm font-bold">{Math.round(stats.completionRate)}%</span>
              </div>
              <Progress value={stats.completionRate} className="h-3" />
              <p className="text-xs text-muted-foreground">
                {50 - stats.totalAccessed > 0 
                  ? `${50 - stats.totalAccessed} more resources to reach your goal` 
                  : 'Goal achieved! Keep up the great work!'}
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <div className="p-4 rounded-lg border">
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircle2 className="h-5 w-5 text-green-600" />
                  <span className="font-medium">Completed</span>
                </div>
                <div className="text-2xl font-bold">{stats.totalAccessed}</div>
              </div>

              <div className="p-4 rounded-lg border">
                <div className="flex items-center gap-2 mb-2">
                  <Clock className="h-5 w-5 text-orange-600" />
                  <span className="font-medium">In Progress</span>
                </div>
                <div className="text-2xl font-bold">
                  {Math.max(0, Math.min(10, 50 - stats.totalAccessed))}
                </div>
              </div>

              <div className="p-4 rounded-lg border">
                <div className="flex items-center gap-2 mb-2">
                  <Target className="h-5 w-5 text-blue-600" />
                  <span className="font-medium">Target</span>
                </div>
                <div className="text-2xl font-bold">50</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Achievements */}
        <Card className="animate-slide-up" style={{ animationDelay: '0.6s' }}>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Award className="h-5 w-5 mr-2" />
              Achievements
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2">
              {achievements.map((achievement, index) => {
                const Icon = achievement.icon;
                return (
                  <div
                    key={index}
                    className={`p-4 rounded-lg border-2 transition-all duration-300 ${
                      achievement.earned
                        ? 'border-primary bg-primary/5'
                        : 'border-border opacity-50'
                    }`}
                  >
                    <div className="flex items-start gap-4">
                      <div className={`p-3 rounded-full ${achievement.bgColor}`}>
                        <Icon className={`h-6 w-6 ${achievement.color}`} />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-semibold">{achievement.title}</h3>
                          {achievement.earned && (
                            <Badge variant="default" className="text-xs">
                              Earned
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {achievement.description}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card className="animate-slide-up" style={{ animationDelay: '0.7s' }}>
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
            ) : accessLogs.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">
                No activity yet. Start accessing resources to track your progress!
              </p>
            ) : (
              <div className="space-y-3">
                {accessLogs.slice(0, 10).map((log: any, index) => (
                  <div
                    key={log.id}
                    className="flex items-center justify-between p-3 rounded-lg hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-full bg-primary/10">
                        <BookOpen className="h-4 w-4 text-primary" />
                      </div>
                      <div>
                        <p className="text-sm font-medium">
                          {log.resource?.title || 'Resource'}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {log.action} • {log.resource?.category}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {format(new Date(log.accessed_at), 'MMM dd, HH:mm')}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </StudentLayout>
  );
}
