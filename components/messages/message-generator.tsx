'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Copy, RefreshCw, Loader2, Check, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import type { Lead } from '@/types';

interface MessageGeneratorProps {
  leadId: string;
  lead: Lead;
  onClose: () => void;
}

export function MessageGenerator({
  leadId,
  lead,
  onClose,
}: MessageGeneratorProps) {
  const [context, setContext] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generateMessage = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/ai/generate-message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ leadId, context: context.trim() || undefined }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to generate message');
      }

      const data = await response.json();
      setMessage(data.message);
      toast.success('Message generated!');
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'Generation failed';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = async () => {
    if (!message) return;
    await navigator.clipboard.writeText(message);
    setCopied(true);
    toast.success('Copied to clipboard!');
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-blue-600" />
            Generate Outreach Message
          </DialogTitle>
          <DialogDescription>
            Create a personalized message for {lead.name || lead.company}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="rounded-lg bg-muted p-3 space-y-1">
            <p className="text-sm">
              <strong>Lead:</strong> {lead.name || 'Unknown'}
            </p>
            <p className="text-sm">
              <strong>Company:</strong> {lead.company || 'Unknown'}
            </p>
            {lead.website && (
              <p className="text-sm">
                <strong>Website:</strong> {lead.website}
              </p>
            )}
            {lead.location && (
              <p className="text-sm">
                <strong>Location:</strong> {lead.location}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="context">
              Context / Your Offer (optional)
            </Label>
            <Textarea
              id="context"
              placeholder="e.g., I help real estate agents generate more leads through digital marketing..."
              value={context}
              onChange={(e) => setContext(e.target.value)}
              rows={3}
            />
            <p className="text-xs text-muted-foreground">
              Add context about your service or what you want to offer
            </p>
          </div>

          {!message ? (
            <Button
              className="w-full"
              onClick={generateMessage}
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Sparkles className="mr-2 h-4 w-4" />
                  Generate Message
                </>
              )}
            </Button>
          ) : (
            <div className="space-y-3">
              <div className="rounded-lg border bg-background p-4">
                <p className="text-sm whitespace-pre-wrap">{message}</p>
              </div>

              <div className="flex gap-2">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={copyToClipboard}
                >
                  {copied ? (
                    <>
                      <Check className="mr-2 h-4 w-4" />
                      Copied!
                    </>
                  ) : (
                    <>
                      <Copy className="mr-2 h-4 w-4" />
                      Copy
                    </>
                  )}
                </Button>
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => {
                    setMessage(null);
                    generateMessage();
                  }}
                  disabled={loading}
                >
                  {loading ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <RefreshCw className="mr-2 h-4 w-4" />
                  )}
                  Regenerate
                </Button>
              </div>
            </div>
          )}

          {error && <p className="text-sm text-destructive">{error}</p>}
        </div>
      </DialogContent>
    </Dialog>
  );
}
