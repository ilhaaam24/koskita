import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'

dotenv.config({ path: '.env.local' })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseKey) {
  console.error("Missing credentials in .env.local")
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseKey)

async function check() {
  console.log("Querying promos from Supabase...")
  const { data, error } = await supabase.from('promos').select('*')
  if (error) {
    console.error("Error querying 'promos' table:", error.message)
  } else {
    console.log("Successfully connected! Promos data:")
    console.log(JSON.stringify(data, null, 2))
  }
}

check()
