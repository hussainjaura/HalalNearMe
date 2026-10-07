import { useState, useEffect } from "react"
import { useApp } from "../context/AppContext";
import LocationPrompt from "../components/LocationPrompt";
import CitySearchModal from "../components/CitySearchModal";

function Home(){

    // lets put some states:
    const {location, setLocation, locationRequested, setLocationRequested, authFetch, isAuthenticated, saved, setSaved} = useApp();
    const [restaurants, setRestaurants] = useState([]);
    const [searchLoading, setSearchLoading] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);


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
                // console.log('API Key:', import.meta.env.VITE_FOURSQUARE_API_KEY)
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
    const toggleSave = async (restaurant) => {
        if(!isAuthenticated){
            alert('Please sign in to save restaurants!')
            return
        }

        // logged in → save to database!
        const isAlreadySaved = saved.some(r => r.fsq_place_id === restaurant.fsq_place_id)

        if(isAlreadySaved) {
            // delete from database:
            await authFetch(`http://localhost:3000/saved/${restaurant.fsq_place_id}`, {
                method: 'DELETE'
            })
            setSaved(saved.filter(r => r.fsq_place_id !== restaurant.fsq_place_id))
        } else {
            // save to database:
            await authFetch('http://localhost:3000/saved', {
                method: 'POST',
                body: JSON.stringify({
                    fsq_place_id: restaurant.fsq_place_id,
                    name: restaurant.name,
                    address: restaurant.location?.address,
                    postcode: restaurant.location?.postcode || null,
                    locality: restaurant.location?.locality || null,
                    phone: restaurant.tel,
                    distance: restaurant.distance
                })
            })
            setSaved([...saved, restaurant])
        }
    }

    // to check if a restaurant is saved or not:
    const isSaved = (restaurant) => {
        return saved.some(r => r.fsq_place_id === restaurant.fsq_place_id)
    }

    const handleCitySelect = async (cityName) => {

        // so what is happening is that when the user sets the location then it sets the cityName to that city
        // rather than reseting the city:

        if (cityName === 'current') {
            setLocation(null)
            // let it trigger the browser location again
            setLocationRequested(false)
            setIsModalOpen(false)

            // then get real location directly:
            navigator.geolocation.getCurrentPosition(
            (position) => {
                setLocation({
                    lat: position.coords.latitude,
                    lng: position.coords.longitude
                })
            },
            (err) => {
                alert('Please allow location access!')

            }
            )
            return
        }

        try {
            // fetch the data for cities
            const res = await fetch(
            `https://nominatim.openstreetmap.org/search?q=${cityName}&format=json&limit=1`
            )
            const data = await res.json()
            console.log('Data Recieved:', data)
            // now get that restaurant data and filter it to fit 
            if(data.length === 0){
                alert('City not found!')
                return
            }
            // parsing the data to setLocation:
            setLocation({ lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) })
            // close the modal:
            setIsModalOpen(false)
            // send the restaurants to setRestaurants useState and then  display them on div:
            setRestaurants(data.results || [])

        } catch(err) {
            console.log('Error:', err)
            setSearchLoading(false)
        }
    }



    if(loading && locationRequested) return <p>Getting your Location... 📍</p>
    if(error) return <p style={{ color: 'red' }} >{error}</p>

    return (
    <div>
        <h1>HalalNearMe 🌙</h1>

        {/* the button for search a different city and the popup */}
        <button onClick={() => setIsModalOpen(true)}>
            🔍 Search a different city
        </button>

        <CitySearchModal
            isOpen={isModalOpen}
            onClose={() => setIsModalOpen(false)}
            onCitySelect={handleCitySelect}
        />


        {/* now we need to implement where when we click the city the results are being displayed on UI */}
        {/* we need to map through the data and display it the same way we do it with the restaurants down below: */}
        <div>
            {restaurants.map(restaurant => (
                    <div key={restaurant.fsq_place_id}>
                        <h3>{restaurant.name}</h3>
                        <p>📍 {restaurant.location?.address || 'Address not available'}</p>
                        <p>📍 {restaurant.location?.postcode || 'Postcode not available'}</p>
                        <p>📍 {restaurant.location?.locality || 'Locality not available'}</p>
                        <p>🚶 {restaurant.distance}m away</p>
                        {restaurant.tel && <p>📞 {restaurant.tel}</p>}
                        <button onClick={() => toggleSave(restaurant)}>
                            {isSaved(restaurant) ? '❤️ Saved' : '🤍 Save'}
                        </button>
                    </div>
            ))}
        </div>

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
                        <p>📍 {restaurant.location?.postcode || 'Postcode not available'}</p>
                        <p>📍 {restaurant.location?.locality || 'Locality not available'}</p>
                        <p>🚶 {restaurant.distance}m away</p>
                        {restaurant.tel && <p>📞 {restaurant.tel}</p>}
                        <button onClick={() => toggleSave(restaurant)}>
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