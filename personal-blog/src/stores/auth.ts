import { computed, ref } from 'vue'
import type { User } from '@supabase/supabase-js'
import { supabase } from '@/lib/supabaseClient'
import type { Profile } from '@/types'

const currentUser = ref<User | null>(null)
const profile = ref<Profile | null>(null)
const initializing = ref(false)
const initialized = ref(false)
let initPromise: Promise<void> | null = null

const ensureProfileRecord = async (user: User, override?: Partial<Profile>) => {
  const fallbackUsername = user.email?.split('@')[0] ?? `user-${user.id.slice(0, 6)}`
  const username = (override?.username && override.username.trim()) || fallbackUsername
  const fullName = (override?.full_name && override.full_name.trim()) || override?.username || null
  const { error } = await supabase.from('profiles').upsert({
    id: user.id,
    username,
    full_name: fullName,
    avatar_url: override?.avatar_url ?? null,
    bio: override?.bio ?? null,
  })

  if (error) {
    console.error('Failed to ensure profile record', error)
  }
}

const fetchProfile = async (user: User) => {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .maybeSingle()

  if (error) {
    console.error('Failed to load profile', error)
    profile.value = null
    return
  }

  if (!data) {
    await ensureProfileRecord(user)
    profile.value = {
      id: user.id,
      username: user.email?.split('@')[0] ?? `user-${user.id.slice(0, 6)}`,
      full_name: null,
      avatar_url: null,
      bio: null,
      created_at: new Date().toISOString(),
    }
  } else {
    profile.value = data
  }
}

export const initAuth = () => {
  if (initPromise) return initPromise

  initPromise = (async () => {
    initializing.value = true
    try {
      const {
        data: { session },
        error,
      } = await supabase.auth.getSession()

      if (error) {
        console.error('Failed to get session:', error)
        currentUser.value = null
        profile.value = null
      } else {
        currentUser.value = session?.user ?? null
        console.log('Session check:', {
          hasSession: !!session,
          userId: session?.user?.id || 'null',
          email: session?.user?.email || 'null',
        })

        if (currentUser.value) {
          await fetchProfile(currentUser.value)
        }
      }

      // 监听认证状态变化
      supabase.auth.onAuthStateChange(async (event, session) => {
        console.log('Auth state changed:', event, session?.user?.email || 'null')
        currentUser.value = session?.user ?? null
        if (currentUser.value) {
          await fetchProfile(currentUser.value)
        } else {
          profile.value = null
        }
      })
    } catch (err) {
      console.error('Auth initialization error:', err)
      currentUser.value = null
      profile.value = null
    } finally {
      initializing.value = false
      initialized.value = true
    }
  })()

  return initPromise
}

export const useAuthStore = () => {
  const isAuthenticated = computed(() => currentUser.value !== null)

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw error
  }

  const signUp = async (email: string, password: string, username?: string) => {
    const { data, error } = await supabase.auth.signUp({ email, password })
    if (error) throw error
    if (data.user) {
      await ensureProfileRecord(data.user, {
        id: data.user.id,
        username: username || email.split('@')[0],
        full_name: username || email.split('@')[0],
        avatar_url: null,
        bio: null,
        created_at: new Date().toISOString(),
      } as Profile)
      await fetchProfile(data.user)
    }
  }

  const signOut = async () => {
    const { error } = await supabase.auth.signOut()
    if (error) throw error
    profile.value = null
  }

  return {
    currentUser,
    profile,
    isAuthenticated,
    initializing,
    initialized,
    signIn,
    signUp,
    signOut,
  }
}

export const authState = {
  currentUser,
  profile,
  initializing,
  initialized,
}
