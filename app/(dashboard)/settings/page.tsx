'use client';

import { useState } from 'react';
import { useAuth } from '@/components/auth/auth-provider';
import { createClient } from '@/lib/supabase/client';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Loader2, Check, Sparkles, Zap } from 'lucide-react';
import { toast } from 'sonner';
import type { AIProvider } from '@/types';
import { LIMITS } from '@/lib/constants';

export default function SettingsPage() {
  const { user, profile, refreshProfile } = useAuth();
  const [saving, setSaving] = useState(false);
  const [aiProvider, setAiProvider] = useState<AIProvider>(
    profile?.ai_provider || 'openai'
  );
  const supabase = createClient();

  const handleSave = async () => {
    if (!user) return;

    setSaving(true);
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ ai_provider: aiProvider })
        .eq('id', user.id);

      if (error) throw error;

      await refreshProfile();
      toast.success('Settings saved!');
    } catch {
      toast.error('Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  const remainingGenerations =
    LIMITS.GENERATIONS_PER_DAY - (profile?.daily_generations || 0);

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground">
          Manage your account and AI preferences
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Account</CardTitle>
          <CardDescription>Your account information</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Email</Label>
            <p className="text-sm text-muted-foreground">{user?.email}</p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5" />
            AI Provider
          </CardTitle>
          <CardDescription>
            Choose which AI model to use for message generation
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="ai-provider">Default AI Provider</Label>
            <Select
              value={aiProvider}
              onValueChange={(value) => setAiProvider(value as AIProvider)}
            >
              <SelectTrigger id="ai-provider">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="openai">
                  <div className="flex items-center gap-2">
                    <div className="h-4 w-4 rounded bg-green-500" />
                    OpenAI GPT-4
                  </div>
                </SelectItem>
                <SelectItem value="claude">
                  <div className="flex items-center gap-2">
                    <div className="h-4 w-4 rounded bg-orange-500" />
                    Claude (Anthropic)
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">
              Both providers produce high-quality, personalized messages. Claude
              tends to be more conversational, while GPT-4 is more structured.
            </p>
          </div>

          <Button onClick={handleSave} disabled={saving}>
            {saving ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Check className="mr-2 h-4 w-4" />
            )}
            Save Changes
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5" />
            Usage & Limits
          </CardTitle>
          <CardDescription>Your daily usage and rate limits</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">AI Generations Today</p>
                <p className="text-sm text-muted-foreground">
                  Resets at midnight UTC
                </p>
              </div>
              <Badge
                variant={remainingGenerations > 10 ? 'secondary' : 'destructive'}
              >
                {remainingGenerations} / {LIMITS.GENERATIONS_PER_DAY} remaining
              </Badge>
            </div>

            <Separator />

            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Leads Per Search</p>
                <p className="text-sm text-muted-foreground">
                  Maximum leads returned per search
                </p>
              </div>
              <Badge variant="outline">{LIMITS.LEADS_PER_SEARCH}</Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>About LeadGen AI</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            LeadGen AI is an AI-assisted outbound system that helps you find
            leads and write better, personalized outreach messages. This is not
            a spam tool &mdash; we focus on quality, human-like communication.
          </p>
          <Separator className="my-4" />
          <p className="text-xs text-muted-foreground">
            Version 1.0.0 &bull; Built with Next.js, Supabase, and AI
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
