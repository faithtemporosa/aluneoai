import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET() {
  try {
    const supabase = await createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Fetch leads with their messages
    const { data: leads, error: leadsError } = await supabase
      .from('leads')
      .select(
        `
        *,
        messages (
          generated_message,
          ai_provider,
          created_at
        )
      `
      )
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (leadsError) {
      throw leadsError;
    }

    if (!leads || leads.length === 0) {
      return NextResponse.json(
        { error: 'No leads to export' },
        { status: 404 }
      );
    }

    // Create CSV content
    const headers = [
      'Name',
      'Company',
      'Email',
      'Website',
      'Location',
      'Source Query',
      'Created At',
      'Latest Message',
      'Message Provider',
    ];

    const rows = leads.map((lead) => {
      const latestMessage = lead.messages?.[0];
      return [
        lead.name || '',
        lead.company || '',
        lead.email || '',
        lead.website || '',
        lead.location || '',
        lead.source_query || '',
        new Date(lead.created_at).toLocaleDateString(),
        latestMessage?.generated_message?.replace(/"/g, '""') || '',
        latestMessage?.ai_provider || '',
      ];
    });

    const csvContent = [
      headers.join(','),
      ...rows.map((row) =>
        row.map((cell) => `"${cell}"`).join(',')
      ),
    ].join('\n');

    // Return CSV file
    return new NextResponse(csvContent, {
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': `attachment; filename="leads-export-${new Date().toISOString().split('T')[0]}.csv"`,
      },
    });
  } catch (error) {
    console.error('Export error:', error);
    return NextResponse.json(
      { error: 'Failed to export leads' },
      { status: 500 }
    );
  }
}
