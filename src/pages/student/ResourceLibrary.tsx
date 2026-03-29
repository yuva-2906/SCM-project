import { useEffect, useState } from 'react';
import StudentLayout from '@/components/layouts/StudentLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Search, BookOpen, FileText, Video, Download, Eye, Lock, RefreshCw } from 'lucide-react';
import { getResourcesForStudent, logResourceAccess, getStudentActivePolicy } from '@/db/api';
import { useAuth } from '@/contexts/AuthContext';
import type { Resource } from '@/types';
import { toast } from 'sonner';
import { useMultipleRealtimeSubscriptions } from '@/hooks/useRealtime';

export default function ResourceLibrary() {
  const { profile } = useAuth();
  const [resources, setResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');

  useEffect(() => {
    if (profile?.id) {
      loadResources();
    }
  }, [profile?.id]);

  // Real-time subscriptions for resources, policies, and student_policies
  useMultipleRealtimeSubscriptions([
    {
      table: 'resources',
      onUpdate: () => {
        console.log('Resources updated');
        if (profile?.id) loadResources();
      },
    },
    {
      table: 'student_policies',
      onUpdate: () => {
        console.log('Student policies updated');
        if (profile?.id) {
          loadResources();
          toast.info('Your access policy has been updated');
        }
      },
      filter: profile?.id ? { column: 'student_id', value: profile.id } : undefined,
    },
    {
      table: 'policies',
      onUpdate: () => {
        console.log('Policies updated');
        if (profile?.id) loadResources();
      },
    },
  ]);

  const loadResources = async () => {
    if (!profile?.id) return;
    try {
      const data = await getResourcesForStudent(profile.id);
      setResources(data);
    } catch (error) {
      console.error('Failed to load resources:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAccessResource = async (resource: Resource, action: string) => {
    if (!profile?.id) return;
    try {
      const policyData = await getStudentActivePolicy(profile.id);
      await logResourceAccess(profile.id, resource.id, action, policyData?.policy_id);
      toast.success(`${action === 'view' ? 'Viewing' : 'Downloading'} ${resource.title}`);
    } catch (error) {
      console.error('Failed to access resource:', error);
      toast.error('Failed to access resource');
    }
  };

  const filteredResources = resources.filter((resource) => {
    const matchesSearch = resource.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || resource.category === categoryFilter;
    const matchesType = typeFilter === 'all' || resource.type === typeFilter;
    return matchesSearch && matchesCategory && matchesType;
  });

  const categories = Array.from(new Set(resources.map(r => r.category)));

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'video':
        return Video;
      case 'document':
        return FileText;
      default:
        return BookOpen;
    }
  };

  return (
    <StudentLayout>
      <div className="space-y-6">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Resource Library</h2>
          <p className="text-muted-foreground">
            Access educational resources based on your policy
          </p>
        </div>

        {/* Filters */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search resources..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className="w-full md:w-[180px]">
                  <SelectValue placeholder="Category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {categories.map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      {cat}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger className="w-full md:w-[180px]">
                  <SelectValue placeholder="Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="article">Article</SelectItem>
                  <SelectItem value="video">Video</SelectItem>
                  <SelectItem value="document">Document</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Resources Grid */}
        {loading ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[...Array(6)].map((_, i) => (
              <Skeleton key={i} className="h-48 w-full bg-muted" />
            ))}
          </div>
        ) : filteredResources.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Lock className="h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-lg font-medium">No resources available</p>
              <p className="text-sm text-muted-foreground text-center mt-2">
                {resources.length === 0
                  ? 'No active policy assigned to your account'
                  : 'No resources match your search criteria'}
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredResources.map((resource) => {
              const TypeIcon = getTypeIcon(resource.type);
              return (
                <Card key={resource.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <TypeIcon className="h-5 w-5 text-primary" />
                      <Badge variant="outline">{resource.type}</Badge>
                    </div>
                    <CardTitle className="text-lg mt-2">{resource.title}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <Badge variant="secondary">{resource.category}</Badge>
                    </div>
                    {resource.description && (
                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {resource.description}
                      </p>
                    )}
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        className="flex-1"
                        onClick={() => handleAccessResource(resource, 'view')}
                      >
                        <Eye className="mr-2 h-4 w-4" />
                        View
                      </Button>
                      <Button
                        size="sm"
                        className="flex-1"
                        onClick={() => handleAccessResource(resource, 'download')}
                      >
                        <Download className="mr-2 h-4 w-4" />
                        Download
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </StudentLayout>
  );
}
