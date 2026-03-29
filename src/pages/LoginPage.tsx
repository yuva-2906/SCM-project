import { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { LogIn, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const { signInWithUsername, profile, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Redirect if already logged in
  useEffect(() => {
    if (user && profile) {
      const from = (location.state as any)?.from;
      if (from && from !== '/login') {
        navigate(from);
      } else {
        // Redirect based on role
        if (profile.role === 'admin') {
          navigate('/admin/dashboard');
        } else if (profile.role === 'institution') {
          navigate('/institution/dashboard');
        } else {
          navigate('/student/dashboard');
        }
      }
    }
  }, [user, profile, navigate, location]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    // Validate username format (only letters, digits, and underscore)
    if (!/^[a-zA-Z0-9_]+$/.test(username)) {
      setError('Username can only contain letters, numbers, and underscores');
      setIsLoading(false);
      return;
    }

    const { error: signInError } = await signInWithUsername(username, password);

    if (signInError) {
      setError('Invalid username or password');
      setIsLoading(false);
      return;
    }

    toast.success('Login successful!');
    // The useEffect above will handle the redirect
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-background via-background to-primary/5 p-4">
      <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>
      
      <Card className="w-full max-w-md animate-scale-in relative z-10 shadow-xl">
        <CardHeader className="space-y-1 text-center">
          <div className="flex justify-center mb-4 animate-bounce-in">
            <div className="p-4 rounded-full bg-primary/10">
              <LogIn className="h-8 w-8 text-primary" />
            </div>
          </div>
          <CardTitle className="text-3xl font-bold animate-slide-down">Welcome Back</CardTitle>
          <CardDescription className="text-base animate-slide-down" style={{ animationDelay: '0.1s' }}>
            Sign in to I-Enabled Education
          </CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-4">
            {error && (
              <Alert variant="destructive" className="animate-slide-down">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            <div className="space-y-2 animate-slide-up" style={{ animationDelay: '0.2s' }}>
              <Label htmlFor="username">Username</Label>
              <Input
                id="username"
                type="text"
                placeholder="Enter your username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                disabled={isLoading}
                className="transition-all duration-300 focus:scale-105"
              />
            </div>
            <div className="space-y-2 animate-slide-up" style={{ animationDelay: '0.3s' }}>
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={isLoading}
                className="transition-all duration-300 focus:scale-105"
              />
            </div>
            <div className="flex justify-between items-center animate-slide-up" style={{ animationDelay: '0.4s' }}>
              <Link 
                to="/forgot-password" 
                className="text-sm text-primary hover:underline transition-all duration-300 hover:translate-x-1"
              >
                Forgot password?
              </Link>
            </div>
            <div className="text-sm text-muted-foreground text-center animate-slide-up" style={{ animationDelay: '0.5s' }}>
              Don't have an account?{' '}
              <Link to="/signup" className="text-primary hover:underline font-medium transition-all duration-300">
                Sign up
              </Link>
            </div>
          </CardContent>
          <CardFooter className="animate-slide-up" style={{ animationDelay: '0.6s' }}>
            <Button 
              type="submit" 
              className="w-full transition-all duration-300 hover:scale-105 hover:shadow-lg" 
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  <LogIn className="mr-2 h-4 w-4" />
                  Sign In
                </>
              )}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
