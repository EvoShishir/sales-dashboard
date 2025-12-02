'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { useLogin } from '@/lib/auth';

export default function LoginPage() {
  const router = useRouter();
  const [tokenType, setTokenType] = useState('frontEndTest');
  const loginMutation = useLogin();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    loginMutation.mutate(tokenType, {
      onSuccess: () => {
        router.push('/');
      },
    });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl font-bold">Login</CardTitle>
          <CardDescription>
            Enter your token type to access the sales dashboard
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="tokenType">Token Type</Label>
              <Input
                id="tokenType"
                type="text"
                placeholder="Enter token type"
                value={tokenType}
                onChange={(e) => setTokenType(e.target.value)}
                required
                disabled={loginMutation.isPending}
              />
              <p className="text-sm text-muted-foreground">
                Example: frontEndTest
              </p>
            </div>

            {loginMutation.error && (
              <div className="p-3 rounded-md bg-destructive/10 text-destructive text-sm">
                Failed to authenticate. Please check your token type and try again.
              </div>
            )}

            <Button
              type="submit"
              className="w-full"
              disabled={loginMutation.isPending || !tokenType.trim()}
            >
              {loginMutation.isPending ? 'Authenticating...' : 'Login'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
