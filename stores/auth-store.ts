import { createStore } from 'zustand/vanilla'
import { jwtDecode } from 'jwt-decode'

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

export const createAuthStore = (initState?: Partial<AuthState>) => {
  return createStore<AuthStore>()((set, get) => ({
    accessToken: null,
    accessTokenExp: null,
    ...initState,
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
}
