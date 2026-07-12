import { create } from 'zustand'

interface AuthState {
  accessToken: string | null
  accessTokenExp: number | null
}

interface AuthActions {
  setTokens: (token: string, exp: number) => void
  clearTokens: () => void
  isExpired: () => boolean
}

export type AuthStore = AuthState & AuthActions

export const useAuthStore = create<AuthStore>((set, get) => ({
  accessToken: null,
  accessTokenExp: null,
  setTokens: (token: string, exp: number) => {
    set({ accessToken: token, accessTokenExp: exp })
  },
  clearTokens: () => set({ accessToken: null, accessTokenExp: null }),
  isExpired: () => {
    const exp = get().accessTokenExp
    if (!exp) return true
    return Date.now() >= exp * 1000 - 10_000 // 10s buffer
  },
}))
