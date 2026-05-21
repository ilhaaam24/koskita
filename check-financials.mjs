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
  console.log("Checking tables...")
  const { data: rentals, error: rErr } = await supabase.from('rentals').select('id, monthly_price, status')
  const { data: invoices, error: iErr } = await supabase.from('invoices').select('id, amount, status')
  const { data: expenses, error: eErr } = await supabase.from('expenses').select('id, amount, category')

  console.log("Rentals:", rErr ? rErr.message : rentals.length, rentals)
  console.log("Invoices:", iErr ? iErr.message : invoices.length, invoices)
  console.log("Expenses:", eErr ? eErr.message : expenses.length, expenses)
}

check()
