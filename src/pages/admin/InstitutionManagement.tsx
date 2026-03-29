import { useEffect, useState } from 'react';
import AdminLayout from '@/components/layouts/AdminLayout';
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
import { Skeleton } from '@/components/ui/skeleton';
import { Plus, Pencil, Trash2, Building2, RefreshCw } from 'lucide-react';
import { getAllInstitutions, createInstitution, updateInstitution, deleteInstitution } from '@/db/api';
import type { Institution } from '@/types';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { useRealtimeSubscription } from '@/hooks/useRealtime';

export default function InstitutionManagement() {
  const [institutions, setInstitutions] = useState<Institution[]>([]);
  const [loading, setLoading] = useState(true);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    id: '',
    name: '',
    description: '',
  });

  useEffect(() => {
    loadInstitutions();
  }, []);

  // Real-time subscription to institutions table
  useRealtimeSubscription('institutions', () => {
    console.log('Institutions changed, reloading...');
    loadInstitutions();
    toast.info('Institutions updated');
  });

  const loadInstitutions = async () => {
    try {
      const data = await getAllInstitutions();
      setInstitutions(data);
    } catch (error) {
      console.error('Failed to load institutions:', error);
      toast.error('Failed to load institutions');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async () => {
    if (!formData.name.trim()) {
      toast.error('Institution name is required');
      return;
    }

    try {
      await createInstitution({
        name: formData.name,
        description: formData.description,
      });
      toast.success('Institution created successfully');
      setIsCreateDialogOpen(false);
      setFormData({ id: '', name: '', description: '' });
      loadInstitutions();
    } catch (error) {
      console.error('Failed to create institution:', error);
      toast.error('Failed to create institution');
    }
  };

  const handleEdit = async () => {
    if (!formData.name.trim()) {
      toast.error('Institution name is required');
      return;
    }

    try {
      await updateInstitution(formData.id, {
        name: formData.name,
        description: formData.description,
      });
      toast.success('Institution updated successfully');
      setIsEditDialogOpen(false);
      setFormData({ id: '', name: '', description: '' });
      loadInstitutions();
    } catch (error) {
      console.error('Failed to update institution:', error);
      toast.error('Failed to update institution');
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete "${name}"? This action cannot be undone.`)) {
      return;
    }

    try {
      await deleteInstitution(id);
      toast.success('Institution deleted successfully');
      loadInstitutions();
    } catch (error) {
      console.error('Failed to delete institution:', error);
      toast.error('Failed to delete institution. It may have associated users or policies.');
    }
  };

  const openEditDialog = (institution: Institution) => {
    setFormData({
      id: institution.id,
      name: institution.name,
      description: institution.description || '',
    });
    setIsEditDialogOpen(true);
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between animate-slide-down">
          <div>
            <h2 className="text-3xl font-bold tracking-tight">Institution Management</h2>
            <p className="text-muted-foreground mt-2">
              Manage educational institutions in the system • Real-time updates enabled
            </p>
          </div>
          <div className="flex gap-2">
            <Button 
              variant="outline"
              onClick={() => {
                setLoading(true);
                loadInstitutions();
              }}
              className="transition-all duration-300 hover:scale-105"
            >
              <RefreshCw className="mr-2 h-4 w-4" />
              Refresh
            </Button>
            <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
              <DialogTrigger asChild>
                <Button className="transition-all duration-300 hover:scale-105">
                  <Plus className="mr-2 h-4 w-4" />
                  Add Institution
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Create New Institution</DialogTitle>
                  <DialogDescription>
                    Add a new educational institution to the system
                  </DialogDescription>
                </DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="create-name">Institution Name *</Label>
                  <Input
                    id="create-name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Enter institution name"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="create-description">Description</Label>
                  <Textarea
                    id="create-description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Enter institution description"
                    rows={3}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleCreate}>Create Institution</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          </div>
        </div>

        <Card className="animate-scale-in" style={{ animationDelay: '0.1s' }}>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Building2 className="h-5 w-5 mr-2" />
              All Institutions
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-2">
                {[...Array(5)].map((_, i) => (
                  <Skeleton key={i} className="h-16 w-full bg-muted" />
                ))}
              </div>
            ) : institutions.length === 0 ? (
              <div className="text-center py-12">
                <Building2 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No institutions found</p>
                <p className="text-sm text-muted-foreground mt-2">
                  Click "Add Institution" to create your first institution
                </p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Created</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {institutions.map((institution, index) => (
                    <TableRow 
                      key={institution.id}
                      className="animate-slide-up"
                      style={{ animationDelay: `${0.2 + index * 0.05}s` }}
                    >
                      <TableCell className="font-medium">{institution.name}</TableCell>
                      <TableCell className="max-w-md truncate">
                        {institution.description || 'No description'}
                      </TableCell>
                      <TableCell>
                        {format(new Date(institution.created_at), 'MMM dd, yyyy')}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => openEditDialog(institution)}
                            className="transition-all duration-300 hover:scale-110"
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDelete(institution.id, institution.name)}
                            className="transition-all duration-300 hover:scale-110 text-destructive"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        {/* Edit Dialog */}
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit Institution</DialogTitle>
              <DialogDescription>
                Update institution information
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="edit-name">Institution Name *</Label>
                <Input
                  id="edit-name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Enter institution name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-description">Description</Label>
                <Textarea
                  id="edit-description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Enter institution description"
                  rows={3}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleEdit}>Save Changes</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </AdminLayout>
  );
}
