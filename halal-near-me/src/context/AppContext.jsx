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
            // sessionStorage is checked as well because "keep me signed in" off puts the login there instead:
            const saved = localStorage.getItem('user') || sessionStorage.getItem('user')
            return saved ? JSON.parse(saved) : null
        } catch {
            localStorage.removeItem('user')
            sessionStorage.removeItem('user')
            return null
        }
    })

    const [token, setToken] = useState(() => {
        return localStorage.getItem('token') || sessionStorage.getItem('token') || null
    })

    // login funtion and we will pass userdata and usertoken as paramters:
    // remember comes from the keep me signed in tickbox, true keeps the login after the browser closes (localStorage),
    // false only keeps it until the tab or browser is closed (sessionStorage), the default is true so nothing changes for old calls:
    const login = (userData, userToken, remember = true) => {
        setUser(userData)
        setToken(userToken)
        const keep = remember ? localStorage : sessionStorage
        const drop = remember ? sessionStorage : localStorage
        // clearing the other one so an old login cant be left behind there:
        drop.removeItem('user')
        drop.removeItem('token')
        keep.setItem('user', JSON.stringify(userData))
        keep.setItem('token', userToken)
    }
    // logging out to get rid of user n token from local storage:
    const logout =() =>{
        setUser(null)
        setToken(null)
        // clearing the saved list here when logging out, it used to be done inside an effect which lint didnt like:
        setSaved([])
        localStorage.removeItem('user')
        localStorage.removeItem('token')
        sessionStorage.removeItem('user')
        sessionStorage.removeItem('token')
    }

    // converts to boolean and will give false if undefined or null:
    const isAuthenticated = !!token

    // small message that pops up at the bottom of the screen, this is here because before
    // when a save failed nothing told the user so it just looked like the button did nothing:
    const [toast, setToast] = useState(null)

    // action is optional, like { label: 'View saved', to: '/saved' } and it shows as a link inside the toast:
    const showToast = (message, type = 'info', action = null) => {
        // id changes every time so the same message twice still restarts the timer:
        setToast({ message, type, action, id: Date.now() })
    }

    // used when the link in the toast is clicked so it closes straight away:
    const hideToast = () => setToast(null)

    // hides the toast after a few seconds on its own:
    useEffect(() => {
        if(!toast) return
        // a bit longer when there is a link in it so there is time to click it:
        const timer = setTimeout(() => setToast(null), toast.action ? 6500 : 4500)
        return () => clearTimeout(timer)
    }, [toast])

    // helper function to make the authenticated requests:
    // url would be the web address and options would be whats gonna happen like method: POST etc:
    const authFetch = async(url, options = {}) => {
        const res = await fetch(url, {
            ...options,
            headers: {
                'Content-Type': 'application/json',
                'Authorization' : `Bearer ${token}`,
                ...options.headers
            }
        })

        // the token only lasts 7 days, after that the server says 401 but the app still
        // thought we were signed in (token was still in local storage) so saving silently failed,
        // here i sign the user out so they get sent to sign in again:
        if(res.status === 401 && token){
            logout()
            showToast('Your session expired, please sign in again.', 'error')
        }

        return res
    }

    // I am having this in appContext so I can globally use these and they perisist over different pages:
    const [saved, setSaved] = useState([])

    // fetch saved restaurants when user logs in:
    useEffect(() => {
        // nothing to fetch when logged out, logout() already cleared the list:
        if (!token) return

        const fetchSaved = async () => {
            try {
                // using authFetch now so an expired token is handled in one place:
                const res = await authFetch(`${import.meta.env.VITE_API_URL}/saved`)
                // if the server said no then keep what we have, dont wipe the list with an empty one:
                if(!res.ok) return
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
            , toast, showToast, hideToast
        }}
         >{children}</AppContext.Provider>
    )
}


// now making the hook to use context:
// this hook lives in the same file on purpose, so i switch off the fast refresh lint rule for it:
// eslint-disable-next-line react-refresh/only-export-components
export function useApp(){
    return useContext(AppContext)
}