import InstitutionLayout from '@/components/layouts/InstitutionLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart3 } from 'lucide-react';

export default function ResourceMonitoring() {
  return (
    <InstitutionLayout>
      <div className="space-y-6">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Resource Monitoring</h2>
          <p className="text-muted-foreground">
            Track resource access and usage statistics
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              Access Statistics
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground text-center py-8">
              Resource monitoring dashboard - View access patterns and usage statistics
            </p>
          </CardContent>
        </Card>
      </div>
    </InstitutionLayout>
  );
}
