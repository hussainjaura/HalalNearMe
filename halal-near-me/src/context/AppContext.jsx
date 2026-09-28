import { createContext, useContext, useState } from "react";

// to create the context:
const AppContext = createContext()

// to create the provider:
export function AppProvider({children}){
    const [location, setLocation] = useState(() => {
        try {
            const saved = localStorage.getItem('userLocation')
            return saved ? JSON.parse(saved) : null
        } catch {
            localStorage.removeItem('userLocation')
            return null
        }
    })

    const [locationRequested, setLocationRequested] = useState(false);

    // now we need to have usestates for tokens and our users from the auth.js:
    // and we would probably save them in local storage as well:
    const [user, setUser] = useState(() => {
        try {
            const saved = localStorage.getItem('user')
            return saved ? JSON.parse(saved) : null
        } catch {
            localStorage.removeItem('user')
            return null
        }
    })

    const [token, setToken] = useState(() => {
        return localStorage.getItem('token') || null
    })

    // login funtion and we will pass userdata and usertoken as paramters:
    const login = (userData, userToken) => {
        setUser(userData)
        setToken(userToken)
        localStorage.setItem('user', JSON.stringify(userData))
        localStorage.setItem('token', userToken)
    }
    // logging out to get rid of user n token from local storage:
    const logout =() =>{
        setUser(null)
        setToken(null)
        localStorage.removeItem('user')
        localStorage.removeItem('token')
    }

    // converts to boolean and will give false if undefined or null:
    const isAuthenticated = !!token

    return(
        <AppContext.Provider value={{
            location, setLocation, locationRequested, setLocationRequested
            , login, logout, user, token, isAuthenticated
        }}
         >{children}</AppContext.Provider>
    )
}


// now making the hook to use context:
export function useApp(){
    return useContext(AppContext)
}