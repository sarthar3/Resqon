import React from 'react'

const AuthContext = React.createContext()

export function AuthProvider({ children }){
  const [user, setUser] = React.useState(() => {
    try{ return JSON.parse(localStorage.getItem('resqon_user')) } catch{ return null }
  })
  function login(u){
    setUser(u)
    localStorage.setItem('resqon_user', JSON.stringify(u))
  }
  function logout(){
    setUser(null)
    localStorage.removeItem('resqon_user')
  }
  return <AuthContext.Provider value={{user, login, logout}}>{children}</AuthContext.Provider>
}

export function useAuth(){ return React.useContext(AuthContext) }
