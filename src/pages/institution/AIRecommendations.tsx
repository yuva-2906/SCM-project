import { useEffect, useState } from 'react';
import InstitutionLayout from '@/components/layouts/InstitutionLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Lightbulb, TrendingUp, CheckCircle, XCircle } from 'lucide-react';
import { getAIRecommendations, applyAIRecommendation, dismissAIRecommendation } from '@/db/api';
import { useAuth } from '@/contexts/AuthContext';
import type { AIRecommendation } from '@/types';
import { toast } from 'sonner';

export default function AIRecommendations() {
  const { profile } = useAuth();
  const [recommendations, setRecommendations] = useState<AIRecommendation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (profile?.institution_id) {
      loadRecommendations();
    }
  }, [profile?.institution_id]);

  const loadRecommendations = async () => {
    if (!profile?.institution_id) return;
    try {
      const data = await getAIRecommendations(profile.institution_id);
      setRecommendations(data);
    } catch (error) {
      console.error('Failed to load recommendations:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApply = async (id: string) => {
    try {
      await applyAIRecommendation(id);
      toast.success('Recommendation applied successfully');
      loadRecommendations();
    } catch (error) {
      console.error('Failed to apply recommendation:', error);
      toast.error('Failed to apply recommendation');
    }
  };

  const handleDismiss = async (id: string) => {
    try {
      await dismissAIRecommendation(id);
      toast.success('Recommendation dismissed');
      loadRecommendations();
    } catch (error) {
      console.error('Failed to dismiss recommendation:', error);
      toast.error('Failed to dismiss recommendation');
    }
  };

  return (
    <InstitutionLayout>
      <div className="space-y-6">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">AI Recommendations</h2>
          <p className="text-muted-foreground">
            AI-powered policy optimization suggestions
          </p>
        </div>

        {loading ? (
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <Skeleton key={i} className="h-48 w-full bg-muted" />
            ))}
          </div>
        ) : recommendations.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Lightbulb className="h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-lg font-medium">No recommendations available</p>
              <p className="text-sm text-muted-foreground text-center mt-2">
                Insufficient data for recommendations — check back after more usage is recorded
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {recommendations.map((rec) => (
              <Card key={rec.id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <CardTitle className="flex items-center gap-2">
                        <Lightbulb className="h-5 w-5 text-warning" />
                        {rec.title}
                      </CardTitle>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline">
                          Confidence: {rec.confidence_score}%
                        </Badge>
                        {rec.predicted_impact && (
                          <Badge variant="secondary">
                            <TrendingUp className="h-3 w-3 mr-1" />
                            {rec.predicted_impact}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm text-muted-foreground">{rec.summary}</p>
                  
                      <p className="text-sm font-medium mb-2">Affected Categories:</p>
                      <div className="flex flex-wrap gap-2">
                        {rec.affected_categories.map((category: string, idx: number) => (
                          <Badge key={idx} variant="outline">
                            {category}
                          </Badge>
                        ))}
                      </div>

                  <div className="flex gap-2">
                    <Button onClick={() => handleApply(rec.id)}>
                      <CheckCircle className="mr-2 h-4 w-4" />
                      Apply Recommendation
                    </Button>
                    <Button variant="outline" onClick={() => handleDismiss(rec.id)}>
                      <XCircle className="mr-2 h-4 w-4" />
                      Dismiss
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </InstitutionLayout>
  );
}
