import { createContext, useContext, useState } from "react";

// to create the context:
const AppContext = createContext()

// to create the provider:
export function AppProvider({children}){
    const [location, setLocation] = useState(() => {
        const saved = localStorage.getItem('userLocation')
        return saved ? JSON.parse(saved) : null
    })

    const [locationRequested, setLocationRequested] = useState(false);

    return(
        <AppContext.Provider value={{
            location, setLocation, locationRequested, setLocationRequested
        }}
         >{children}</AppContext.Provider>
    )
}


// now making the hook to use context:
export function useApp(){
    return useContext(AppContext)
}