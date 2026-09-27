import { useState, useEffect } from "react"

function Home(){

    // lets put some states:
    const [location, setLocation] = useState(null);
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

    useEffect(() => {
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
    }, [])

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
            saved.filter(r => r.fsq_place_id !== restaurant.fsq_place_id)
        } else {
            setSaved([...saved, restaurant])
        }
    }

    // to check if a restaurant is saved or not:
    const isSaved = (restaurant) => {
        return saved.some(r => r.fsq_place_id === restaurant.fsq_place_id)
    }



    if(loading) return <p>Getting your Location... 📍</p>
    if(error) return <p style={{ color: 'red' }} >{error}</p>

    return(
        <div>
            <h1>HalalNearMe 🌙</h1>
            <p>📍 Southampton, UK!</p>

            {searchLoading && <p>Searching for halal restaurants... 🔍</p>}

            {!searchLoading && restaurants.length === 0 && (<p>No halal restaurants found nearby!</p>)}

            {restaurants.map(restaurant => (
                <div key={restaurant.fsq_place_id}>
                    <h3>{restaurant.name}</h3>
                    <p>📍 {restaurant.location?.address || 'Address not available'}</p>
                    <p>🚶 {restaurant.distance}m away</p>
                    {restaurant.tel && <p>📞 {restaurant.tel}</p>}
                    <p>🗓 Last updated: {restaurant.date_refreshed}</p>
                    <button onClick={() => toggleSave(restaurant)}>{isSaved(restaurant) ? '❤️ Saved' : '🤍 Save'}</button>
                </div>
            ))}
            <p>Lat: {location.lat}</p>
            <p>Lng: {location.lng}</p>
        </div>
    )
}

export default Home