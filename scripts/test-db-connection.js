/* eslint-disable @typescript-eslint/no-require-imports */
require('dotenv').config({ path: '.env.local' });
const { neon } = require('@neondatabase/serverless');

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.error('DATABASE_URL is not configured.');
  process.exit(1);
}

const sql = neon(connectionString);

async function testDatabase() {
  console.log('Database bağlantısı test ediliyor...');
  console.log('DATABASE_URL:', connectionString.replace(/:[^:@]+@/, ':****@'));

  try {
    // Test basic connection
    await sql`SELECT 1 as test`;
    console.log('✅ Database bağlantısı başarılı!');

    // Check if commissions table exists
    const tables = await sql`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
    `;
    console.log('📊 Tablolar:', tables.map(t => t.table_name).join(', '));

    // Check commissions data
    const commissions = await sql`SELECT * FROM commissions`;
    console.log(`📋 ${commissions.length} komisyon bulundu`);

    // Check announcements
    const announcements = await sql`SELECT * FROM announcements`;
    console.log(`📢 ${announcements.length} duyuru bulundu`);

  } catch (error) {
    console.error('❌ Database hatası:', error.message);
    process.exit(1);
  }
}

testDatabase();
