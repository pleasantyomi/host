#!/usr/bin/env node

/**
 * Run specific database migrations
 * Usage: node run-specific-migration.js <migration-file-path>
 */

const { createClient } = require('@supabase/supabase-js')
const fs = require('fs')
const path = require('path')

// Load environment variables
require('dotenv').config({ path: '.env.local' })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Missing required environment variables:')
  console.error('   - NEXT_PUBLIC_SUPABASE_URL')
  console.error('   - SUPABASE_SERVICE_ROLE_KEY')
  console.error('\nPlease check your .env.local file')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseServiceKey)

async function runSpecificMigration() {
  const migrationFile = process.argv[2]
  
  if (!migrationFile) {
    console.error('❌ Please provide a migration file path')
    console.error('Usage: node run-specific-migration.js <migration-file-path>')
    process.exit(1)
  }

  try {
    console.log(`🚀 Running migration: ${migrationFile}...\n`)
    
    // Read the migration file
    const migrationPath = path.resolve(migrationFile)
    if (!fs.existsSync(migrationPath)) {
      throw new Error(`Migration file not found: ${migrationPath}`)
    }
    
    const migrationSQL = fs.readFileSync(migrationPath, 'utf8')
    
    // Execute the migration
    const { error } = await supabase.rpc('exec', { sql: migrationSQL })
    
    if (error) {
      throw error
    }
    
    console.log('✅ Migration executed successfully!')
    
  } catch (error) {
    console.error('❌ Migration failed:', error.message)
    process.exit(1)
  }
}

runSpecificMigration()
