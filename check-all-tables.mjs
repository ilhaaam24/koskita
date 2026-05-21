import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'

dotenv.config({ path: './.env.local' })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY

if (!supabaseUrl || !supabaseKey) {
  console.error("Missing credentials in .env.local")
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseKey)

async function check() {
  const tables = ['rooms', 'room_images', 'promos', 'tenants', 'rentals', 'invoices', 'expenses', 'contact_messages', 'maintenance_tickets']
  for (const table of tables) {
    const { data, error } = await supabase.from(table).select('*')
    if (error) {
      console.error(`Error querying ${table}:`, error.message)
    } else {
      console.log(`Table '${table}' has ${data.length} records.`)
      if (data.length > 0) {
        console.log(`Sample from ${table}:`, data.slice(0, 2))
      }
    }
  }
}

check()
