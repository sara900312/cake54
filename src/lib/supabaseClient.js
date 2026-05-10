import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://ykyzviqwscrjjkucorlp.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlreXp2aXF3c2NyamprdWNvcmxwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM2NzA1NjcsImV4cCI6MjA3OTI0NjU2N30.sXpyumNFfZ_bqqZt28LOQQjDM040y7R-9-jIXy_KIps';

// Validate Supabase configuration
const validateSupabaseConfig = () => {
  const missingConfig = [];

  if (!supabaseUrl) missingConfig.push('VITE_SUPABASE_URL');
  if (!supabaseAnonKey) missingConfig.push('VITE_SUPABASE_ANON_KEY');

  if (missingConfig.length > 0) {
    console.warn(
      `⚠️  Missing Supabase configuration: ${missingConfig.join(', ')}\n` +
      'The app will work with limited functionality. Some features requiring database access will not be available.'
    );
    return false;
  }

  return true;
};

// Validate before creating client
const isConfigValid = validateSupabaseConfig();

// Retry logic for failed requests
const retryFetch = async (args, maxRetries = 3, delayMs = 1000) => {
  let lastError;
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      return await fetch(...args);
    } catch (error) {
      lastError = error;
      if (attempt < maxRetries - 1) {
        // Exponential backoff
        await new Promise(resolve => setTimeout(resolve, delayMs * Math.pow(2, attempt)));
      }
    }
  }
  throw lastError;
};

export const supabase = isConfigValid ? createClient(supabaseUrl, supabaseAnonKey, {
  global: {
    fetch: async (...args) => {
      try {
        const response = await retryFetch(args, 3, 500);
        // Only log actual network errors, not response errors
        if (!response.ok && response.status >= 500) {
          console.warn(`Supabase API error (${response.status}):`, response.statusText);
        }
        return response;
      } catch (error) {
        // Log network errors but with less noise
        if (error.name === 'TypeError' && error.message.includes('Failed to fetch')) {
          console.debug('Network connectivity issue with Supabase after retries');
        } else {
          console.error('Supabase fetch error:', error);
        }
        throw error;
      }
    }
  },
  realtime: {
    params: {
      eventsPerSecond: 10,
    },
  },
  db: {
    schema: 'public',
  },
  // Removed global Content-Type header to allow proper file uploads
  // File uploads need their natural content-type detection, not forced JSON
}) : null;

// Add error listener for fetch errors
if (supabase) {
  // Note: Fetch patching removed to avoid interfering with module loading
  // The original implementation could cause issues with Vite's dynamic imports
}
