"use client"

import React, { createContext, useContext, useEffect, useState } from "react"
import { User, Session } from "@supabase/supabase-js"

interface AuthContextType {
  user: User | null
  session: Session | null
  isLoading: boolean
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

// Mock user data for development - auth temporarily disconnected
const MOCK_USER: User = {
  id: "mock-user-id-000000000000",
  app_metadata: {},
  user_metadata: {
    email: "demo@student.ai",
    name: "Demo Student"
  },
  aud: "authenticated",
  created_at: new Date().toISOString(),
  email: "demo@student.ai",
  role: "authenticated"
} as User

const MOCK_SESSION: Session = {
  access_token: "mock-access-token",
  refresh_token: "mock-refresh-token",
  expires_in: 3600,
  expires_at: Math.floor(Date.now() / 1000) + 3600,
  token_type: "bearer",
  user: MOCK_USER
} as Session

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user] = useState<User | null>(MOCK_USER)
  const [session] = useState<Session | null>(MOCK_SESSION)
  const [isLoading] = useState(false)

  const signOut = async () => {
    // Auth temporarily disconnected - signOut does nothing
    console.log("Sign out is disabled (auth temporarily disconnected)")
  }

  return (
    <AuthContext.Provider value={{ user, session, isLoading, signOut }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuthContext = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error("useAuthContext must be used within an AuthProvider")
  }
  return context
}
