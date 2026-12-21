import { createContext, useContext, useState, useEffect } from "react";

// to create the context:
const AppContext = createContext()


// to create the provider:
export function AppProvider({children}){

    // access the distance from here:
    const [location, setLocation] = useState(() => {
        try {
            // this is here so an old location saved by the earlier version doesnt skip the landing page, i clear it once:
            localStorage.removeItem('userLocation')
            // now the location only lives in sessionStorage, so a refresh keeps it but opening the site fresh starts on the landing page:
            const saved = sessionStorage.getItem('userLocation')
            // I have to compare theses lat and log to the restaurants distance
            console.log(saved)
            return saved ? JSON.parse(saved) : null
        } catch {
            sessionStorage.removeItem('userLocation')
            return null
        }
    })

    // to save the user real gps location:
    const [userRealLocation, setUserRealLocation] = useState(null);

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

    // helper function to make the authenticated requests:
    // url would be the web address and options would be whats gonna happen like method: POST etc:
    const authFetch = async(url, options = {}) => {
        return fetch(url, {
            ...options,
            headers: {
                'Content-Type': 'application/json',
                'Authorization' : `Bearer ${token}`,
                ...options.headers
            }
        })
    }

    // I am having this in appContext so I can globally use these and they perisist over different pages:
    const [saved, setSaved] = useState([])

    // fetch saved restaurants when user logs in:
    useEffect(() => {
        if (!token) {
            // clears all when log out
            setSaved([])
            return
        }

        const fetchSaved = async () => {
            try {
                const res = await fetch(`${import.meta.env.VITE_API_URL}/saved`, {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                })
                const data = await res.json()
                setSaved(data.restaurants || [])
            } catch(err) {
                console.log('Error fetching saved:', err)
            }
        }

        fetchSaved()
    }, [token])

    return(
        <AppContext.Provider value={{
            location, setLocation, locationRequested, setLocationRequested
            , login, logout, user, token, isAuthenticated, authFetch, saved, setSaved, userRealLocation, setUserRealLocation
        }}
         >{children}</AppContext.Provider>
    )
}


// now making the hook to use context:
export function useApp(){
    return useContext(AppContext)
}