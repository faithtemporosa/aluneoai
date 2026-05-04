import type { LeadSearchResult } from '@/types';

const APIFY_API_URL = 'https://api.apify.com/v2';
const MAX_LEADS_PER_SEARCH = 50;

interface ApifyRunResponse {
  data: {
    id: string;
    status: string;
    defaultDatasetId: string;
  };
}

interface ApifyDatasetItem {
  name?: string;
  companyName?: string;
  company?: string;
  email?: string;
  website?: string;
  url?: string;
  location?: string;
  address?: string;
  city?: string;
  [key: string]: unknown;
}

// Mock data for development/demo purposes when Apify is not configured
const MOCK_LEADS: LeadSearchResult[] = [
  {
    name: 'John Smith',
    company: 'Smith Real Estate Group',
    email: 'john@smithrealestate.com',
    website: 'https://smithrealestate.com',
    location: 'Miami, FL',
  },
  {
    name: 'Sarah Johnson',
    company: 'Coastal Properties Miami',
    email: 'sarah@coastalproperties.com',
    website: 'https://coastalproperties.com',
    location: 'Miami Beach, FL',
  },
  {
    name: 'Michael Chen',
    company: 'Chen & Associates Realty',
    email: 'mchen@chenrealty.com',
    website: 'https://chenrealty.com',
    location: 'Coral Gables, FL',
  },
  {
    name: 'Emily Rodriguez',
    company: 'Sunshine State Homes',
    email: 'emily@sunshinestates.com',
    website: 'https://sunshinestates.com',
    location: 'Brickell, Miami',
  },
  {
    name: 'David Park',
    company: 'Park Luxury Properties',
    email: 'david@parkluxury.com',
    website: 'https://parkluxury.com',
    location: 'Miami, FL',
  },
];

function generateMockLeads(query: string, count: number): LeadSearchResult[] {
  // Generate leads based on the query for demo purposes
  const baseLeads = MOCK_LEADS.map((lead, index) => ({
    ...lead,
    location: query.includes('in ')
      ? query.split('in ')[1]?.trim() || lead.location
      : lead.location,
    company: `${lead.company} ${index + 1}`,
  }));

  // Duplicate and vary to reach the requested count
  const results: LeadSearchResult[] = [];
  for (let i = 0; i < Math.min(count, MAX_LEADS_PER_SEARCH); i++) {
    const baseLead = baseLeads[i % baseLeads.length];
    results.push({
      ...baseLead,
      name: i < baseLeads.length ? baseLead.name : `${baseLead.name} Jr.`,
      company:
        i < baseLeads.length
          ? baseLead.company
          : `${baseLead.company.replace(/\d+$/, '')}${i + 1}`,
      email: `contact${i + 1}@example${i + 1}.com`,
    });
  }

  return results;
}

export async function searchLeads(query: string): Promise<LeadSearchResult[]> {
  const apiToken = process.env.APIFY_API_TOKEN;

  // Use mock data if Apify is not configured
  if (!apiToken || apiToken === 'your_apify_api_token') {
    console.log('Using mock lead data (Apify not configured)');
    return generateMockLeads(query, 10);
  }

  try {
    // Using Google Maps Scraper actor as an example
    // You can replace this with any Apify actor that suits your needs
    const actorId = 'nwua9Gu5YrADL7ZDj'; // Google Maps Scraper

    // Start the actor run
    const runResponse = await fetch(
      `${APIFY_API_URL}/acts/${actorId}/runs?token=${apiToken}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          searchStringsArray: [query],
          maxCrawledPlacesPerSearch: MAX_LEADS_PER_SEARCH,
          language: 'en',
          includeWebResults: false,
        }),
      }
    );

    if (!runResponse.ok) {
      throw new Error(`Failed to start Apify run: ${runResponse.statusText}`);
    }

    const runData = (await runResponse.json()) as ApifyRunResponse;
    const runId = runData.data.id;

    // Wait for the run to complete (with timeout)
    let status = 'RUNNING';
    let attempts = 0;
    const maxAttempts = 60; // 5 minutes max wait

    while (status === 'RUNNING' && attempts < maxAttempts) {
      await new Promise((resolve) => setTimeout(resolve, 5000));

      const statusResponse = await fetch(
        `${APIFY_API_URL}/actor-runs/${runId}?token=${apiToken}`
      );
      const statusData = (await statusResponse.json()) as ApifyRunResponse;
      status = statusData.data.status;
      attempts++;
    }

    if (status !== 'SUCCEEDED') {
      throw new Error(`Apify run failed with status: ${status}`);
    }

    // Fetch the results
    const datasetResponse = await fetch(
      `${APIFY_API_URL}/actor-runs/${runId}/dataset/items?token=${apiToken}`
    );

    if (!datasetResponse.ok) {
      throw new Error('Failed to fetch Apify results');
    }

    const items = (await datasetResponse.json()) as ApifyDatasetItem[];

    // Transform Apify results to our LeadSearchResult format
    const leads: LeadSearchResult[] = items
      .slice(0, MAX_LEADS_PER_SEARCH)
      .map((item) => ({
        name: item.name || '',
        company: item.companyName || item.company || item.name || '',
        email: item.email || null,
        website: item.website || item.url || null,
        location:
          item.location || item.address || item.city
            ? `${item.city || ''} ${item.address || ''}`.trim()
            : null,
      }));

    return leads;
  } catch (error) {
    console.error('Apify search error:', error);
    // Fallback to mock data on error
    console.log('Falling back to mock data due to Apify error');
    return generateMockLeads(query, 10);
  }
}
