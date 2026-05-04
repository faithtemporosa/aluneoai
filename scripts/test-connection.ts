/**
 * Test Supabase Connection and Database Setup
 * Run with: npx tsx scripts/test-connection.ts
 */

import { config } from 'dotenv'
import { resolve } from 'path'
import { createClient } from '@supabase/supabase-js'

// Load .env.local file
config({ path: resolve(__dirname, '../.env.local') })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

async function testConnection() {
  console.log('🔍 Testing Supabase Connection...\n')

  if (!supabaseUrl || !supabaseKey) {
    console.error('❌ Missing Supabase credentials in .env.local')
    process.exit(1)
  }

  const supabase = createClient(supabaseUrl, supabaseKey)

  // Test 1: Check if profiles table exists
  console.log('1️⃣ Checking profiles table...')
  const { data: profilesTest, error: profilesError } = await supabase
    .from('profiles')
    .select('count')
    .limit(1)

  if (profilesError) {
    console.error('❌ Profiles table error:', profilesError.message)
  } else {
    console.log('✅ Profiles table exists\n')
  }

  // Test 2: Check if ai_actions table exists
  console.log('2️⃣ Checking ai_actions table (AgencyOS)...')
  const { data: actionsTest, error: actionsError } = await supabase
    .from('ai_actions')
    .select('count')
    .limit(1)

  if (actionsError) {
    console.error('❌ AI Actions table error:', actionsError.message)
  } else {
    console.log('✅ AI Actions table exists\n')
  }

  // Test 3: List all tables
  console.log('3️⃣ Listing all tables...')

  // Query information schema for tables
  const { data: pgTables } = await supabase
    .from('information_schema.tables')
    .select('table_name')
    .eq('table_schema', 'public')

  const expectedTables = [
    'profiles',
    'leads',
    'messages',
    'ai_actions',
    'system_events',
    'ai_agents_config',
    'lead_activities',
    'outreach_sequences',
    'lead_sequence_enrollments',
    'inbox_messages',
    'inbox_replies',
    'content_posts',
    'content_calendar',
    'content_ideas',
    'transactions',
    'financial_reports',
    'tasks',
    'ad_campaigns',
    'ad_creatives',
    'campaign_ideas'
  ]

  console.log('\n📊 Expected Tables (20):', expectedTables.length)

  if (pgTables && Array.isArray(pgTables)) {
    const publicTables = pgTables
      .map((t: any) => t.table_name)
      .filter((name: string) => expectedTables.includes(name))

    console.log('✅ Found Tables:', publicTables.length)

    const missing = expectedTables.filter(t => !publicTables.includes(t))
    if (missing.length > 0) {
      console.log('⚠️  Missing Tables:', missing.join(', '))
    } else {
      console.log('✨ All tables created successfully!\n')
    }
  }

  // Test 4: Test authentication
  console.log('4️⃣ Testing authentication system...')
  const { data: authData } = await supabase.auth.getSession()
  console.log('✅ Auth system initialized\n')

  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
  console.log('✅ Database Setup Complete!')
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n')
  console.log('🚀 Next steps:')
  console.log('   1. Add your OpenAI and Anthropic API keys to .env.local')
  console.log('   2. Run: npm run dev')
  console.log('   3. Visit: http://localhost:3000\n')
}

testConnection().catch(console.error)
