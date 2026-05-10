import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://ykyzviqwscrjjkucorlp.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlreXp2aXF3c2NyamprdWNvcmxwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM2NzA1NjcsImV4cCI6MjA3OTI0NjU2N30.sXpyumNFfZ_bqqZt28LOQQjDM040y7R-9-jIXy_KIps';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function updateCakeBackgrounds() {
  try {
    console.log('🎂 Updating cake backgrounds...');

    // Data to upsert
    const backgroundData = {
      id: 3,
      name: 'Pink Bakery',
      image_url: 'https://ykyzviqwscrjjkucorlp.supabase.co/storage/v1/object/public/cakebackground/Bcake-transparent.webm',
      is_active: true,
      is_default: true,
      created_at: new Date().toISOString(),
    };

    // Upsert the record (insert if not exists, update if exists)
    const { data, error } = await supabase
      .from('cake_backgrounds')
      .upsert([backgroundData], { onConflict: 'id' });

    if (error) {
      console.error('❌ Error updating cake backgrounds:', error);
      process.exit(1);
    }

    console.log('✅ Successfully updated cake backgrounds!');
    console.log('📊 Updated record:', data);
    console.log('🎬 New video URL:', backgroundData.image_url);
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Unexpected error:', error);
    process.exit(1);
  }
}

updateCakeBackgrounds();
