import { useState, useEffect } from "react"
import LocationPrompt from "../components/LocationPrompt";

function Home(){

    // lets put some states:
    // if location is not there pass null if there then makes it easier for browser to remember that user location is already set
    // without worrying about re renders:
    const [location, setLocation] = useState(() => {
        const saved = localStorage.getItem('userLocation')
        return saved ? JSON.parse(saved) : null
    })
    const [locationRequested, setLocationRequested] = useState(false);
    const [restaurants, setRestaurants] = useState([]);
    const [searchLoading, setSearchLoading] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(true);
    // for saving restaurants to the saved tab:
    const [saved, setSaved] = useState(() => {
        const savedData = localStorage.getItem('savedRestaurants');
        return savedData ? JSON.parse(savedData) : []
    })

    // to save to local storage for a restaurant:
    useEffect(() => {
        localStorage.setItem('savedRestaurants', JSON.stringify(saved))
    }, [saved])

    // to save locationRequested for page changing through different pages it persists:
    useEffect(() => {
        localStorage.setItem('locationRequested', locationRequested)
    }, [locationRequested])

    // to save user location:
    useEffect(() => {
        if(location){
            localStorage.setItem('userLocation', JSON.stringify(location))
        }
    }, [location])

    useEffect(() => {
        // if location is not requested then return:
        if(!locationRequested) return 
        // if we cant get users locations then:
        if(!navigator.geolocation){
            setError('Geolocation not supported!');
            setLoading(false);
            return
        }

        navigator.geolocation.getCurrentPosition(
            (position) => {
                setLocation({
                    lat: position.coords.latitude, 
                    lng: position.coords.longitude
                })
                setLoading(false)
            },
            (err) => {
                setError('Please allow location access!');
                setLoading(false)
            }
        )
    }, [locationRequested])

    // now we are going to look out for restaurants:
    useEffect(() => {
        if(!location) return;

        // lets fetch restaurants now:
        const fetchRestaurants = async() => {
            setSearchLoading(true);

            try {
                // fetch url
                // add this BEFORE the fetch:
                console.log('API Key:', import.meta.env.VITE_FOURSQUARE_API_KEY)
                const res = await fetch(
                    `http://localhost:3000/api/restaurants?lat=${location.lat}&lng=${location.lng}`
                )


                console.log('Response Status:', res.status)

                const data = await res.json();
                console.log('Data Recieved:', data)
                setRestaurants(data.results || [])
                setSearchLoading(false)
            } catch(error){
                console.log('Error:', error)
                setError('Failed to fetch restaurants!')
                setSearchLoading(false)
            }
        }
        fetchRestaurants()
    // this would run when location changes:
    }, [location])


    // now we will toggle the saved restaurant:
    const toggleSave = (restaurant) => {
        // some here would give either true or false to isAlreadySaved:
        const isAlreadySaved = saved.some(r => r.fsq_place_id === restaurant.fsq_place_id);

        // checks if already been saved or not:
        if(isAlreadySaved) {
            setSaved(saved.filter(r => r.fsq_place_id !== restaurant.fsq_place_id))
        } else {
            setSaved([...saved, restaurant])
        }
    }

    // now we will focus on building toggle unsave the restaurant:
    const toggleUnSave = (restaurant) => {
        const updated = saved.filter(r => r.fsq_place_id !== restaurant.fsq_place_id)

        setSaved(updated)
        localStorage.setItem('savedRestaurants', JSON.stringify(updated));
    }

    // to check if a restaurant is saved or not:
    const isSaved = (restaurant) => {
        return saved.some(r => r.fsq_place_id === restaurant.fsq_place_id)
    }



    if(loading && locationRequested) return <p>Getting your Location... 📍</p>
    if(error) return <p style={{ color: 'red' }} >{error}</p>

    return (
    <div>
        <h1>HalalNearMe 🌙</h1>

        {/* show button OR restaurants */}
        {!locationRequested ? (
            <LocationPrompt onStart={() => setLocationRequested(true)} />
        ) : !location ? (
            // requested but no location yet → show loading
            <p>Getting your location... 📍</p>
        ) : (
            <div>
                {searchLoading && <p>Searching... 🔍</p>}

                {restaurants.map(restaurant => (
                    <div key={restaurant.fsq_place_id}>
                        <h3>{restaurant.name}</h3>
                        <p>📍 {restaurant.location?.address || 'Address not available'}</p>
                        <p>🚶 {restaurant.distance}m away</p>
                        {restaurant.tel && <p>📞 {restaurant.tel}</p>}
                        <button onClick={() => isSaved(restaurant) ? toggleUnSave(restaurant) : toggleSave(restaurant)}>
                            {isSaved(restaurant) ? '❤️ Saved' : '🤍 Save'}
                        </button>
                    </div>
                ))}
            </div>
        )}
    </div>
)
}

export default Home