'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Building2,
  Mail,
  ExternalLink,
  MapPin,
  MessageSquare,
} from 'lucide-react';
import type { LeadSearchResult } from '@/types';

interface LeadCardProps {
  lead: LeadSearchResult;
  selected: boolean;
  onSelect: () => void;
  index: number;
}

export function LeadCard({ lead, selected, onSelect, index }: LeadCardProps) {
  return (
    <Card
      className={`transition-all ${selected ? 'ring-2 ring-primary' : 'hover:shadow-md'}`}
    >
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <Checkbox checked={selected} onCheckedChange={onSelect} />
            <div>
              <CardTitle className="text-base">
                {lead.name || `Lead #${index + 1}`}
              </CardTitle>
              {lead.company && (
                <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                  <Building2 className="h-3 w-3" />
                  {lead.company}
                </p>
              )}
            </div>
          </div>
          {lead.email && <Badge variant="secondary">Has Email</Badge>}
        </div>
      </CardHeader>
      <CardContent className="space-y-2">
        {lead.email && (
          <a
            href={`mailto:${lead.email}`}
            className="flex items-center gap-2 text-sm text-blue-600 hover:underline"
          >
            <Mail className="h-4 w-4" />
            {lead.email}
          </a>
        )}
        {lead.website && (
          <a
            href={lead.website}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-sm text-blue-600 hover:underline"
          >
            <ExternalLink className="h-4 w-4" />
            {new URL(lead.website).hostname}
          </a>
        )}
        {lead.location && (
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <MapPin className="h-4 w-4" />
            {lead.location}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
