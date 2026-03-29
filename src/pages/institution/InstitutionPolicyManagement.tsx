import InstitutionLayout from '@/components/layouts/InstitutionLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';

export default function InstitutionPolicyManagement() {
  return (
    <InstitutionLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold tracking-tight">Policy Management</h2>
            <p className="text-muted-foreground">
              Create and manage access policies for your students
            </p>
          </div>
          <Button onClick={() => {}}>
            <Plus className="mr-2 h-4 w-4" />
            Create Policy
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Your Policies</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground text-center py-8">
              Policy management interface - Create, edit, and manage policies for your institution
            </p>
          </CardContent>
        </Card>
      </div>
    </InstitutionLayout>
  );
}
