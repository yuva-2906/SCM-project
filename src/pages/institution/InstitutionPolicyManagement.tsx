import { useEffect, useState } from 'react';
import InstitutionLayout from '@/components/layouts/InstitutionLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Plus, Pencil, Trash2, FileText, RefreshCw, X } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/db/supabase';
import type { Policy, PolicyRule } from '@/types';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { useRealtimeSubscription } from '@/hooks/useRealtime';

type PolicyFormData = {
  name: string;
  description: string;
  status: 'draft' | 'active' | 'archived';
  effective_date: string;
  expiry_date: string;
  rules: Array<{
    resource_category: string;
    permission_level: 'view' | 'download' | 'restricted';
  }>;
};

const RESOURCE_CATEGORIES = [
  'Mathematics',
  'Science',
  'Literature',
  'Computer Science',
  'History',
  'Biology',
  'Chemistry',
  'Physics',
  'English',
  'Arts',
];

export default function InstitutionPolicyManagement() {
  const { profile } = useAuth();
  const [policies, setPolicies] = useState<Policy[]>([]);
  const [loading, setLoading] = useState(true);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [formData, setFormData] = useState<PolicyFormData>({
    name: '',
    description: '',
    status: 'draft',
    effective_date: new Date().toISOString().split('T')[0],
    expiry_date: '',
    rules: [{ resource_category: '', permission_level: 'view' }],
  });

  useEffect(() => {
    if (profile?.institution_id) {
      loadPolicies();
    }
  }, [profile?.institution_id]);

  // Real-time subscription
  useRealtimeSubscription('policies', () => {
    console.log('Policies updated');
    if (profile?.institution_id) {
      loadPolicies();
      toast.info('Policies updated');
    }
  });

  const loadPolicies = async () => {
    if (!profile?.institution_id) return;
    try {
      const { data, error } = await supabase
        .from('policies')
        .select('*')
        .eq('institution_id', profile.institution_id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setPolicies(data || []);
    } catch (error) {
      console.error('Failed to load policies:', error);
      toast.error('Failed to load policies');
    } finally {
      setLoading(false);
    }
  };

  const handleCreatePolicy = async () => {
    if (!profile?.institution_id || !profile?.id) {
      toast.error('Institution information not found');
      return;
    }

    if (!formData.name.trim()) {
      toast.error('Policy name is required');
      return;
    }

    if (formData.rules.length === 0 || !formData.rules[0].resource_category) {
      toast.error('At least one policy rule is required');
      return;
    }

    try {
      // Create policy
      const { data: policyData, error: policyError } = await supabase
        .from('policies')
        .insert([{
          name: formData.name,
          description: formData.description,
          institution_id: profile.institution_id,
          status: formData.status,
          effective_date: formData.effective_date || new Date().toISOString(),
          expiry_date: formData.expiry_date || null,
          created_by: profile.id,
          version: 1,
        }] as any)
        .select()
        .single();

      if (policyError) throw policyError;
      if (!policyData) throw new Error('Failed to create policy');

      const createdPolicy = policyData as any;

      // Create policy rules
      const rulesData = formData.rules
        .filter(rule => rule.resource_category)
        .map(rule => ({
          policy_id: createdPolicy.id,
          resource_category: rule.resource_category,
          permission_level: rule.permission_level,
        }));

      if (rulesData.length > 0) {
        const { error: rulesError } = await supabase
          .from('policy_rules')
          .insert(rulesData as any);

        if (rulesError) throw rulesError;
      }

      // If policy is active, assign to all students in institution
      if (formData.status === 'active') {
        const { data: students } = await supabase
          .from('profiles')
          .select('id')
          .eq('institution_id', profile.institution_id)
          .eq('role', 'student');

        if (students && students.length > 0) {
          const assignments = students.map((student: any) => ({
            student_id: student.id,
            policy_id: createdPolicy.id,
          }));

          await supabase.from('student_policies').insert(assignments as any);

          // Create notifications for students
          const notifications = students.map((student: any) => ({
            user_id: student.id,
            title: 'New Policy Created',
            message: `A new access policy "${formData.name}" has been created for your institution.`,
            type: 'policy_created',
          }));

          await supabase.from('notifications').insert(notifications as any);
        }
      }

      toast.success('Policy created successfully');
      setIsCreateDialogOpen(false);
      resetForm();
      loadPolicies();
    } catch (error) {
      console.error('Failed to create policy:', error);
      toast.error('Failed to create policy');
    }
  };

  const handleDeletePolicy = async (policyId: string) => {
    if (!confirm('Are you sure you want to delete this policy?')) return;

    try {
      // Delete policy rules first
      await supabase.from('policy_rules').delete().eq('policy_id', policyId);

      // Delete student assignments
      await supabase.from('student_policies').delete().eq('policy_id', policyId);

      // Delete policy
      const { error } = await supabase.from('policies').delete().eq('id', policyId);

      if (error) throw error;

      toast.success('Policy deleted successfully');
      loadPolicies();
    } catch (error) {
      console.error('Failed to delete policy:', error);
      toast.error('Failed to delete policy');
    }
  };

  const addRule = () => {
    setFormData({
      ...formData,
      rules: [...formData.rules, { resource_category: '', permission_level: 'view' }],
    });
  };

  const removeRule = (index: number) => {
    setFormData({
      ...formData,
      rules: formData.rules.filter((_, i) => i !== index),
    });
  };

  const updateRule = (index: number, field: string, value: string) => {
    const newRules = [...formData.rules];
    newRules[index] = { ...newRules[index], [field]: value };
    setFormData({ ...formData, rules: newRules });
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      status: 'draft',
      effective_date: new Date().toISOString().split('T')[0],
      expiry_date: '',
      rules: [{ resource_category: '', permission_level: 'view' }],
    });
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, 'default' | 'secondary' | 'outline'> = {
      active: 'default',
      draft: 'secondary',
      archived: 'outline',
    };
    return <Badge variant={variants[status] || 'default'}>{status}</Badge>;
  };

  if (!profile?.institution_id) {
    return (
      <InstitutionLayout>
        <Card>
          <CardContent className="py-8">
            <p className="text-center text-muted-foreground">
              You must be assigned to an institution to manage policies.
            </p>
          </CardContent>
        </Card>
      </InstitutionLayout>
    );
  }

  return (
    <InstitutionLayout>
      <div className="space-y-6 animate-fade-in">
        <div className="flex items-center justify-between animate-slide-down">
          <div>
            <h2 className="text-3xl font-bold tracking-tight">Policy Management</h2>
            <p className="text-muted-foreground mt-2">
              Create and manage access policies for your students • Real-time updates enabled
            </p>
          </div>
          <div className="flex gap-2">
            <Button 
              variant="outline"
              onClick={() => {
                setLoading(true);
                loadPolicies();
              }}
            >
              <RefreshCw className="mr-2 h-4 w-4" />
              Refresh
            </Button>
            <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="mr-2 h-4 w-4" />
                  Create Policy
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Create New Policy</DialogTitle>
                  <DialogDescription>
                    Define access rules for educational resources
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="name">Policy Name *</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="e.g., General Access Policy"
                    />
                  </div>
                  <div>
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      placeholder="Describe the purpose of this policy"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="status">Status</Label>
                      <Select
                        value={formData.status}
                        onValueChange={(value: 'draft' | 'active' | 'archived') =>
                          setFormData({ ...formData, status: value })
                        }
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="draft">Draft</SelectItem>
                          <SelectItem value="active">Active</SelectItem>
                          <SelectItem value="archived">Archived</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="effective_date">Effective Date</Label>
                      <Input
                        id="effective_date"
                        type="date"
                        value={formData.effective_date}
                        onChange={(e) => setFormData({ ...formData, effective_date: e.target.value })}
                      />
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <Label>Policy Rules *</Label>
                      <Button type="button" variant="outline" size="sm" onClick={addRule}>
                        <Plus className="h-4 w-4 mr-1" />
                        Add Rule
                      </Button>
                    </div>
                    <div className="space-y-2">
                      {formData.rules.map((rule, index) => (
                        <div key={index} className="flex gap-2 items-end">
                          <div className="flex-1">
                            <Select
                              value={rule.resource_category}
                              onValueChange={(value) => updateRule(index, 'resource_category', value)}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="Select category" />
                              </SelectTrigger>
                              <SelectContent>
                                {RESOURCE_CATEGORIES.map((cat) => (
                                  <SelectItem key={cat} value={cat}>
                                    {cat}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="flex-1">
                            <Select
                              value={rule.permission_level}
                              onValueChange={(value) => updateRule(index, 'permission_level', value)}
                            >
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="view">View Only</SelectItem>
                                <SelectItem value="download">Download</SelectItem>
                                <SelectItem value="restricted">Restricted</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          {formData.rules.length > 1 && (
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              onClick={() => removeRule(index)}
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleCreatePolicy}>Create Policy</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        <Card className="animate-slide-up">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Your Policies
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-2">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-12 w-full bg-muted" />
                ))}
              </div>
            ) : policies.length === 0 ? (
              <div className="text-center py-12">
                <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground mb-4">No policies created yet</p>
                <Button onClick={() => setIsCreateDialogOpen(true)}>
                  <Plus className="mr-2 h-4 w-4" />
                  Create Your First Policy
                </Button>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Policy Name</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Effective Date</TableHead>
                    <TableHead>Created</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {policies.map((policy, index) => (
                    <TableRow
                      key={policy.id}
                      className="animate-slide-up"
                      style={{ animationDelay: `${index * 50}ms` }}
                    >
                      <TableCell className="font-medium">{policy.name}</TableCell>
                      <TableCell>{getStatusBadge(policy.status)}</TableCell>
                      <TableCell>
                        {policy.effective_date
                          ? format(new Date(policy.effective_date), 'MMM dd, yyyy')
                          : 'N/A'}
                      </TableCell>
                      <TableCell>{format(new Date(policy.created_at), 'MMM dd, yyyy')}</TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeletePolicy(policy.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </InstitutionLayout>
  );
}
