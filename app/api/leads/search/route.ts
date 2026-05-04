import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { searchLeads } from '@/lib/scraping/apify';

export async function POST(request: Request) {
  try {
    const supabase = await createClient();

    // Check authentication
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { query } = await request.json();

    if (!query || typeof query !== 'string') {
      return NextResponse.json(
        { error: 'Search query is required' },
        { status: 400 }
      );
    }

    // Search for leads using Apify
    const leads = await searchLeads(query);

    return NextResponse.json({ leads, query });
  } catch (error) {
    console.error('Lead search error:', error);
    return NextResponse.json(
      { error: 'Failed to search leads' },
      { status: 500 }
    );
  }
}
