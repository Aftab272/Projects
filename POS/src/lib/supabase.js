import { createClient } from '@supabase/supabase-js'

// Environment variables for Supabase
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://your-project.supabase.co'
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'your-anon-key'

// Check if Supabase is properly configured
const isSupabaseConfigured = 
  supabaseUrl !== 'https://your-project.supabase.co' && 
  supabaseAnonKey !== 'your-anon-key' &&
  supabaseUrl.includes('supabase.co')

// Create Supabase client
export const supabase = isSupabaseConfigured 
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null

// Log configuration status
if (!isSupabaseConfigured) {
  console.warn('⚠️ Supabase not configured. Using demo mode only.')
  console.log('📝 To enable full backend features:')
  console.log('   1. Create a Supabase project')
  console.log('   2. Update .env file with your credentials')
  console.log('   3. Run the database schema')
} else {
  console.log('✅ Supabase connected successfully!')
}

export { isSupabaseConfigured }

// Database table names
export const TABLES = {
  PRODUCTS: 'products',
  CUSTOMERS: 'customers',
  SALES: 'sales',
  SALE_ITEMS: 'sale_items',
  PURCHASES: 'purchases',
  PURCHASE_ITEMS: 'purchase_items',
  REPAIRS: 'repairs',
  RETURNS: 'returns',
  USERS: 'users',
  CATEGORIES: 'categories',
  SUPPLIERS: 'suppliers',
  SETTINGS: 'settings'
}

// Auth helper functions
export const auth = {
  signUp: (email, password, userData) => {
    if (!supabase) throw new Error('Supabase not configured')
    return supabase.auth.signUp({ 
      email, 
      password,
      options: {
        data: userData
      }
    })
  },
  
  signIn: (email, password) => {
    if (!supabase) throw new Error('Supabase not configured')
    return supabase.auth.signInWithPassword({ email, password })
  },
  
  signOut: () => {
    if (!supabase) throw new Error('Supabase not configured')
    return supabase.auth.signOut()
  },
  
  getUser: () => {
    if (!supabase) throw new Error('Supabase not configured')
    return supabase.auth.getUser()
  },
  
  getSession: () => {
    if (!supabase) throw new Error('Supabase not configured')
    return supabase.auth.getSession()
  },
  
  onAuthStateChange: (callback) => {
    if (!supabase) {
      // Return a mock subscription for demo mode
      return { data: { subscription: { unsubscribe: () => {} } } }
    }
    return supabase.auth.onAuthStateChange(callback)
  }
}

// Database helper functions
export const db = {
  // Generic CRUD operations
  select: (table, query = '*', filters = {}) => {
    if (!supabase) throw new Error('Supabase not configured')
    
    let dbQuery = supabase.from(table).select(query)
    
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        dbQuery = dbQuery.eq(key, value)
      }
    })
    
    return dbQuery
  },
  
  insert: (table, data) => {
    if (!supabase) throw new Error('Supabase not configured')
    return supabase.from(table).insert(data).select()
  },
  
  update: (table, id, data) => {
    if (!supabase) throw new Error('Supabase not configured')
    return supabase.from(table).update(data).eq('id', id).select()
  },
  
  delete: (table, id) => {
    if (!supabase) throw new Error('Supabase not configured')
    return supabase.from(table).delete().eq('id', id)
  },
  
  // Real-time subscriptions
  subscribe: (table, callback, filters = {}) => {
    if (!supabase) {
      // Return mock channel for demo mode
      return { unsubscribe: () => {} }
    }
    
    let channel = supabase
      .channel(`${table}_changes`)
      .on('postgres_changes', 
        { 
          event: '*', 
          schema: 'public', 
          table: table,
          ...filters 
        }, 
        callback
      )
      .subscribe()
    
    return channel
  },
  
  unsubscribe: (channel) => {
    if (supabase && channel) {
      supabase.removeChannel(channel)
    }
  }
}

// Storage helper functions
export const storage = {
  upload: (bucket, path, file) => {
    if (!supabase) throw new Error('Supabase not configured')
    return supabase.storage.from(bucket).upload(path, file)
  },
  
  download: (bucket, path) => {
    if (!supabase) throw new Error('Supabase not configured')
    return supabase.storage.from(bucket).download(path)
  },
  
  getPublicUrl: (bucket, path) => {
    if (!supabase) throw new Error('Supabase not configured')
    return supabase.storage.from(bucket).getPublicUrl(path)
  },
  
  delete: (bucket, paths) => {
    if (!supabase) throw new Error('Supabase not configured')
    return supabase.storage.from(bucket).remove(paths)
  }
}

export default supabase