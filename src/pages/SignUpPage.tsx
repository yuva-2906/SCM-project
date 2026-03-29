import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';
import { getAllInstitutions } from '@/db/api';
import { UserCircle, GraduationCap, Building2, Shield, ArrowRight, ArrowLeft } from 'lucide-react';
import type { UserRole, Institution } from '@/types';
import { useRealtimeSubscription } from '@/hooks/useRealtime';

type SignUpStep = 'role' | 'details';

export default function SignUpPage() {
  const [step, setStep] = useState<SignUpStep>('role');
  const [selectedRole, setSelectedRole] = useState<UserRole | ''>('');
  const [username, setUsername] = useState('');
  const [fullName, setFullName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [institutionId, setInstitutionId] = useState('');
  const [institutions, setInstitutions] = useState<Institution[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const { signUpWithUsername } = useAuth();
  const navigate = useNavigate();

  // Real-time subscription to institutions
  useRealtimeSubscription('institutions', () => {
    console.log('Institutions updated, reloading...');
    loadInstitutions();
  });

  const roleOptions = [
    {
      value: 'admin' as UserRole,
      label: 'Administrator',
      description: 'Manage users, policies, and system settings',
      icon: Shield,
      color: 'text-primary',
      bgColor: 'bg-primary/10 hover:bg-primary/20',
    },
    {
      value: 'institution' as UserRole,
      label: 'Teacher/Institution',
      description: 'Create policies and manage students',
      icon: Building2,
      color: 'text-secondary',
      bgColor: 'bg-secondary/10 hover:bg-secondary/20',
    },
    {
      value: 'student' as UserRole,
      label: 'Student',
      description: 'Access educational resources',
      icon: GraduationCap,
      color: 'text-info',
      bgColor: 'bg-blue-50 hover:bg-blue-100',
    },
  ];

  const loadInstitutions = async () => {
    try {
      const data = await getAllInstitutions();
      setInstitutions(data);
    } catch (error) {
      console.error('Failed to load institutions:', error);
    }
  };

  const handleRoleSelect = async (role: UserRole) => {
    setSelectedRole(role);
    if (role === 'institution' || role === 'student') {
      await loadInstitutions();
    }
  };

  const handleContinue = async () => {
    if (!selectedRole) {
      setError('Please select a role to continue');
      return;
    }
    setError('');
    
    // Load institutions if needed
    if ((selectedRole === 'institution' || selectedRole === 'student') && institutions.length === 0) {
      setIsLoading(true);
      await loadInstitutions();
      setIsLoading(false);
    }
    
    setStep('details');
  };

  const validatePassword = (pwd: string): string | null => {
    if (pwd.length < 8) {
      return 'Password must be at least 8 characters long';
    }
    if (!/[A-Z]/.test(pwd)) {
      return 'Password must contain at least one uppercase letter';
    }
    if (!/[0-9]/.test(pwd)) {
      return 'Password must contain at least one number';
    }
    if (!/[!@#$%^&*(),.?":{}|<>]/.test(pwd)) {
      return 'Password must contain at least one special character';
    }
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    // Validate username format
    if (!/^[a-zA-Z0-9_]+$/.test(username)) {
      setError('Username can only contain letters, numbers, and underscores');
      setIsLoading(false);
      return;
    }

    if (username.length < 3) {
      setError('Username must be at least 3 characters long');
      setIsLoading(false);
      return;
    }

    // Validate password
    const passwordError = validatePassword(password);
    if (passwordError) {
      setError(passwordError);
      setIsLoading(false);
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      setIsLoading(false);
      return;
    }

    // Validate institution for non-admin roles
    if ((selectedRole === 'institution' || selectedRole === 'student')) {
      if (institutions.length === 0) {
        setError('No institutions available. Please sign up as an administrator first to create institutions.');
        setIsLoading(false);
        return;
      }
      if (!institutionId) {
        setError('Please select an institution');
        setIsLoading(false);
        return;
      }
    }

    try {
      // Sign up the user
      const { error: signUpError } = await signUpWithUsername(username, password);

      if (signUpError) {
        if (signUpError.message.includes('already registered')) {
          setError('Username already exists. Please choose a different username.');
        } else {
          setError(signUpError.message || 'Failed to create account. Please try again.');
        }
        setIsLoading(false);
        return;
      }

      // Note: The profile will be created by the trigger with default role
      // Admin will need to update the role and institution after registration
      
      toast.success('Account created successfully! Please wait for admin approval to set your role.');
      
      setTimeout(() => {
        navigate('/login');
      }, 2000);
    } catch (error: any) {
      setError(error.message || 'An unexpected error occurred');
      setIsLoading(false);
    }
  };

  // Role Selection Step
  if (step === 'role') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background p-4">
        <Card className="w-full max-w-2xl animate-fade-in">
          <CardHeader className="space-y-1 text-center">
            <div className="flex justify-center mb-4">
              <UserCircle className="h-16 w-16 text-primary" />
            </div>
            <CardTitle className="text-3xl font-bold">Join I-Enabled Education</CardTitle>
            <CardDescription className="text-base">
              Select your role to get started
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <Alert>
              <AlertDescription className="text-sm">
                <strong>Note:</strong> After registration, an administrator will assign your role and institution access.
              </AlertDescription>
            </Alert>

            <div className="grid gap-4 md:grid-cols-3">
              {roleOptions.map((option) => {
                const Icon = option.icon;
                const isSelected = selectedRole === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => handleRoleSelect(option.value)}
                    className={`relative p-6 rounded-lg border-2 transition-all duration-300 text-left ${
                      isSelected
                        ? 'border-primary shadow-lg scale-105'
                        : 'border-border hover:border-primary/50'
                    } ${option.bgColor}`}
                  >
                    <div className="flex flex-col items-center text-center space-y-3">
                      <div className={`p-3 rounded-full ${isSelected ? 'bg-primary/20' : 'bg-background'}`}>
                        <Icon className={`h-8 w-8 ${isSelected ? 'text-primary' : option.color}`} />
                      </div>
                      <div>
                        <h3 className="font-semibold text-lg">{option.label}</h3>
                        <p className="text-sm text-muted-foreground mt-1">
                          {option.description}
                        </p>
                      </div>
                      {isSelected && (
                        <div className="absolute top-2 right-2">
                          <div className="h-6 w-6 rounded-full bg-primary flex items-center justify-center">
                            <svg className="h-4 w-4 text-primary-foreground" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                            </svg>
                          </div>
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </CardContent>
          <CardFooter className="flex flex-col space-y-4">
            <Button 
              onClick={handleContinue} 
              className="w-full"
              disabled={!selectedRole}
            >
              Continue
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
            <div className="text-sm text-muted-foreground text-center">
              Already have an account?{' '}
              <Link to="/login" className="text-primary hover:underline font-medium">
                Sign in
              </Link>
            </div>
          </CardFooter>
        </Card>
      </div>
    );
  }

  // Details Step
  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md animate-fade-in">
        <CardHeader className="space-y-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setStep('role')}
            className="w-fit mb-2"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back
          </Button>
          <CardTitle className="text-2xl font-bold">
            {roleOptions.find(r => r.value === selectedRole)?.label} Registration
          </CardTitle>
          <CardDescription>
            Complete your profile to get started
          </CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-4">
            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <div className="space-y-2">
              <Label htmlFor="fullName">Full Name *</Label>
              <Input
                id="fullName"
                type="text"
                placeholder="Enter your full name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                disabled={isLoading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="username">Username *</Label>
              <Input
                id="username"
                type="text"
                placeholder="Choose a username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                disabled={isLoading}
                minLength={3}
              />
              <p className="text-xs text-muted-foreground">
                At least 3 characters. Letters, numbers, and underscores only.
              </p>
            </div>

            {(selectedRole === 'institution' || selectedRole === 'student') && (
              <div className="space-y-2">
                <Label htmlFor="institution">Institution *</Label>
                {isLoading ? (
                  <div className="flex items-center justify-center p-3 border rounded-md">
                    <p className="text-sm text-muted-foreground">Loading institutions...</p>
                  </div>
                ) : institutions.length === 0 ? (
                  <Alert>
                    <AlertDescription>
                      No institutions available. Please contact an administrator to create institutions first, or sign up as an administrator to create institutions.
                    </AlertDescription>
                  </Alert>
                ) : (
                  <Select
                    value={institutionId}
                    onValueChange={setInstitutionId}
                    disabled={isLoading}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select your institution" />
                    </SelectTrigger>
                    <SelectContent>
                      {institutions.map((inst) => (
                        <SelectItem key={inst.id} value={inst.id}>
                          {inst.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="password">Password *</Label>
              <Input
                id="password"
                type="password"
                placeholder="Create a password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={isLoading}
                minLength={8}
              />
              <p className="text-xs text-muted-foreground">
                At least 8 characters with uppercase, number, and special character.
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirm Password *</Label>
              <Input
                id="confirmPassword"
                type="password"
                placeholder="Confirm your password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                disabled={isLoading}
                minLength={8}
              />
            </div>
          </CardContent>
          <CardFooter>
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? 'Creating account...' : 'Create Account'}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
