import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import type { LeadSearchResult } from '@/types';

// GET - Fetch user's leads
export async function GET() {
  try {
    const supabase = await createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { data: leads, error } = await supabase
      .from('leads')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (error) {
      throw error;
    }

    return NextResponse.json({ leads: leads || [] });
  } catch (error) {
    console.error('Fetch leads error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch leads' },
      { status: 500 }
    );
  }
}

// POST - Save leads to database
export async function POST(request: Request) {
  try {
    const supabase = await createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { leads, sourceQuery } = (await request.json()) as {
      leads: LeadSearchResult[];
      sourceQuery: string;
    };

    if (!leads || !Array.isArray(leads) || leads.length === 0) {
      return NextResponse.json(
        { error: 'No leads provided' },
        { status: 400 }
      );
    }

    // Prepare leads for insertion
    const leadsToInsert = leads.map((lead) => ({
      user_id: user.id,
      name: lead.name,
      company: lead.company,
      email: lead.email,
      website: lead.website,
      location: lead.location,
      source_query: sourceQuery,
    }));

    const { data: savedLeads, error } = await supabase
      .from('leads')
      .insert(leadsToInsert)
      .select();

    if (error) {
      throw error;
    }

    return NextResponse.json({
      leads: savedLeads,
      message: `Saved ${savedLeads?.length || 0} leads`,
    });
  } catch (error) {
    console.error('Save leads error:', error);
    return NextResponse.json(
      { error: 'Failed to save leads' },
      { status: 500 }
    );
  }
}

// DELETE - Delete leads
export async function DELETE(request: Request) {
  try {
    const supabase = await createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { ids } = (await request.json()) as { ids: string[] };

    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return NextResponse.json(
        { error: 'No lead IDs provided' },
        { status: 400 }
      );
    }

    const { error } = await supabase
      .from('leads')
      .delete()
      .eq('user_id', user.id)
      .in('id', ids);

    if (error) {
      throw error;
    }

    return NextResponse.json({ message: `Deleted ${ids.length} leads` });
  } catch (error) {
    console.error('Delete leads error:', error);
    return NextResponse.json(
      { error: 'Failed to delete leads' },
      { status: 500 }
    );
  }
}
