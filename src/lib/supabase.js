import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

const emptyResult = { data: null, error: null }
const emptyArrayResult = { data: [], error: null }
const notConfiguredError = (msg) => ({ data: null, error: { message: msg || 'Supabase not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY or VITE_SUPABASE_PUBLISHABLE_KEY in .env' } })
const configMsg = 'Supabase not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY or VITE_SUPABASE_PUBLISHABLE_KEY in .env'

function makeQuery(response) {
  const chain = {
    eq: () => chain,
    order: () => chain,
    limit: () => chain,
    single: () => Promise.resolve(emptyResult),
    then: (resolve) => { const p = Promise.resolve(response); return resolve ? p.then(resolve) : p },
    catch: (reject) => Promise.resolve(response).catch(reject),
  }
  return chain
}

function mockSupabase() {
  if (typeof window !== 'undefined') {
    console.warn(
      '%c⚠️ Supabase not configured\n%cSet VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY (or VITE_SUPABASE_PUBLISHABLE_KEY) in your .env file',
      'font-weight:bold;color:orange;font-size:14px',
      'color:#888'
    )
  }

  return {
    from: () => ({
      select: () => makeQuery(emptyArrayResult),
      insert: () => Promise.resolve(notConfiguredError(configMsg)),
      update: () => ({ eq: () => Promise.resolve(notConfiguredError(configMsg)) }),
      delete: () => ({ eq: () => Promise.resolve(notConfiguredError(configMsg)) }),
    }),
    auth: {
      getSession: () => Promise.resolve({ data: { session: null }, error: null }),
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
      signInWithPassword: () => Promise.resolve({ error: new Error(configMsg) }),
      signOut: () => Promise.resolve({ error: null }),
    },
    storage: {
      from: () => ({
        upload: () => Promise.resolve({ error: new Error(configMsg) }),
        getPublicUrl: () => ({ data: { publicUrl: '' } }),
      }),
    },
  }
}

function createSupabaseClient() {
  if (!supabaseUrl || !supabaseAnonKey) {
    return mockSupabase()
  }

  try {
    return createClient(supabaseUrl, supabaseAnonKey)
  } catch (e) {
    console.warn('Failed to initialize Supabase client:', e.message)
    return mockSupabase()
  }
}

export const supabase = createSupabaseClient()
