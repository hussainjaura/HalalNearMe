import { useState, useEffect } from "react"
import { useApp } from "../context/AppContext";
import LocationPrompt from "../components/LocationPrompt";
import CitySearchModal from "../components/CitySearchModal";
import '../styles/Home.css'

function Home(){

    // lets put some states:
    const {location, setLocation, locationRequested, setLocationRequested, authFetch, isAuthenticated, saved, setSaved, userRealLocation, setUserRealLocation} = useApp();
    const [restaurants, setRestaurants] = useState([]);
    const [searchLoading, setSearchLoading] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    // useState to filter out distance and range for a restaurant:
    const [selectedDistance, setSelectedDistance] = useState(Infinity);
    // array for miles:
    const distances = [1,3,5,10,25,'All']


    // the next feature we are goign to implement is that we will have the filter distance and then each restaurant should show far it is from our live location:
    // this formula is Haversine Formula and it calculates the distance between
    // 2 points on a sphere using their lat and longitude coordinates:
    function getDistanceMiles(lat1,lng1,lat2,lng2){
        // earth radius:
        const R = 3958.8

        // convert the degrees to radians:
        const dLat = (lat2 - lat1) * Math.PI / 180
        const dLng = (lng2 - lng1) * Math.PI / 180

        const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
        Math.sin(dLng / 2) * Math.sin(dLng / 2)

        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
        // distance in miles:
        return R * c

    }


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
                const coords = { lat: position.coords.latitude, lng: position.coords.longitude }
                setLocation(coords)
                // saving the real gps location separately:
                setUserRealLocation(coords)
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


            // get real GPS position fresh right now:
            const getRealPosition = () => new Promise((resolve) => {
                navigator.geolocation.getCurrentPosition(
                    (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
                    // if GPS fails resolve with null with no crash:
                    () => resolve(null)
                )
            })

            const realPos = await getRealPosition()
            if(realPos) setUserRealLocation(realPos)

            try {
                // fetch url
                const res = await fetch(
                    `${import.meta.env.VITE_API_URL}/api/restaurants?lat=${location.lat}&lng=${location.lng}`
                )

                if(!res.ok){
                    const errBody = await res.text()
                    setError('Restaurant search is temporarily unavailable!')
                    setSearchLoading(false)
                    return
                }

                const data = await res.json();

                // after fetching now we wanna have the distance from the user locations to the restaurant:
                const resultsWithDistance = (data.results || []).map(restaurant => {
                    const restLat = restaurant.latitude
                    const restLng = restaurant.longitude

                    // console.log("Values for the restaurant location: ",restLat,restLng)

                    if(restLat && restLng && realPos){
                        const miles = getDistanceMiles(
                            realPos.lat,realPos.lng,restLat,restLng
                        )
                        // console.log('Miles calculated:', miles)
                        return {...restaurant, realDistance: miles}
                    }
                    // console.log('Full restaurant object:', JSON.stringify(restaurant, null, 2))
                    return restaurant
                })

                // add the new added distance to the useState:
                setRestaurants(resultsWithDistance)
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

        // logged in so save to database:
        const isAlreadySaved = saved.some(r => r.fsq_place_id === restaurant.fsq_place_id)

        if(isAlreadySaved) {
            // delete from database:
            await authFetch(`${import.meta.env.VITE_API_URL}/saved/${restaurant.fsq_place_id}`, {
                method: 'DELETE'
            })
            setSaved(saved.filter(r => r.fsq_place_id !== restaurant.fsq_place_id))
        } else {
            // save to database:
            const saveRes = await authFetch(`${import.meta.env.VITE_API_URL}/saved`, {
                method: 'POST',
                body: JSON.stringify({
                    fsq_place_id: restaurant.fsq_place_id,
                    name: restaurant.name,
                    address: restaurant.location?.address,
                    postcode: restaurant.location?.postcode || null,
                    locality: restaurant.location?.locality || null,
                    phone: restaurant.tel,
                    // this distance should be the distance from the live locations in MILES
                    distance: restaurant.realDistance ? parseFloat(restaurant.realDistance.toFixed(2)) : parseFloat((restaurant.distance / 1609.34).toFixed(2))
                })
            })
            const saveData = await saveRes.json()
            if(saveRes.ok) {
                setSaved([...saved, restaurant])
            }
        }
    }

    // to check if a restaurant is saved or not:
    const isSaved = (restaurant) => {
        return saved.some(r => r.fsq_place_id === restaurant.fsq_place_id)
    }

    // need to work on this now and if the city is searched it should look for that city and display the results:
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
                const coords = {
                    lat: position.coords.latitude,
                    lng: position.coords.longitude
                }
                setLocation(coords)
                // updating user location here as well:
                setUserRealLocation(coords)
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
            // now get that restaurant data and filter it to fit
            if(data.length === 0){
                alert('City not found!')
                return
            }

            // parsing the data to setLocation:
            setLocation({ lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) })
            // close the modal:
            setIsModalOpen(false)

        } catch(err) {
            console.log('Error:', err)
            setSearchLoading(false)
        }
    }

    // filtered restaurants for users to select from the distance filter:
    const filteredRestaurants = restaurants.filter(r => {
        const distanceInMiles = r.distance / 1609.34

        return distanceInMiles <= selectedDistance
    })

    if(loading && locationRequested) return <p className="msg-loading">Getting your location…</p>
    if(error) return <p className="msg-error" style={{ padding: '40px', textAlign: 'center' }}>{error}</p>


    return (
    <div className="page-container">

        {/* City search modal */}
        <CitySearchModal
            isOpen={isModalOpen}
            onClose={() => setIsModalOpen(false)}
            onCitySelect={handleCitySelect}
        />

        {/* If no location yet: show the hero + location prompt */}
        {!location && !locationRequested ? (
            {/* onOpenCity is here so the "search a different city" link opens the same modal as the results page: */}
            <LocationPrompt onStart={() => setLocationRequested(true)} onOpenCity={() => setIsModalOpen(true)} onCitySelect={handleCitySelect} />

        ) : searchLoading ? (
            <p className="msg-loading">Searching for halal restaurants…</p>

        ) : (
            <div>
                {/* Top row: city button */}
                <div className="home-actions">
                    <span className="home-actions__location">
                        {/* svg pin icon instead of emoji: */}
                        <span className="home-actions__location-icon">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>
                            </svg>
                        </span>
                        Showing results near your location
                    </span>
                    <button className="btn-ghost" onClick={() => setIsModalOpen(true)}>
                        Search a different city
                    </button>
                </div>

                {/* Distance filter pills */}
                <div className="distance-filter">
                    {distances.map(distance => (
                        <button
                            key={distance}
                            className={`distance-pill ${selectedDistance === (distance === 'All' ? Infinity : distance) ? 'distance-pill--active' : ''}`}
                            onClick={() => setSelectedDistance(distance === 'All' ? Infinity : distance)}
                        >
                            {distance === 'All' ? 'All distances' : `Within ${distance} mi`}
                        </button>
                    ))}
                </div>

                {/* restaurant cards */}
                {filteredRestaurants.length === 0 ? (
                    <div className="home-empty">
                        <p>No restaurants found at this distance. Try a wider range.</p>
                    </div>
                ) : (
                    <div className="restaurant-list">
                        {filteredRestaurants.map(restaurant => (
                            <div key={restaurant.fsq_place_id} className="restaurant-card">

                                {/* name and save button: */}
                                <div className="restaurant-card__header">
                                    <h3 className="restaurant-card__name">{restaurant.name}</h3>
                                    {/* icon-only heart button, goes red when saved: */}
                                    <button
                                        className={`save-btn ${isSaved(restaurant) ? 'save-btn--saved' : ''}`}
                                        onClick={() => toggleSave(restaurant)}
                                        aria-label={isSaved(restaurant) ? 'Unsave restaurant' : 'Save restaurant'}
                                    >
                                        {isSaved(restaurant) ? '♥' : '♡'}
                                    </button>
                                </div>

                                {/* address and meta info, using svg icons instead of emojis: */}
                                <div className="restaurant-card__meta">
                                    {restaurant.location?.address && (
                                        <span className="restaurant-card__meta-item">
                                            <span className="restaurant-card__meta-icon">
                                                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>
                                                </svg>
                                            </span>
                                            {restaurant.location.address}
                                            {restaurant.location?.locality ? `, ${restaurant.location.locality}` : ''}
                                            {restaurant.location?.postcode ? ` ${restaurant.location.postcode}` : ''}
                                        </span>
                                    )}
                                    {restaurant.tel && (
                                        <span className="restaurant-card__meta-item">
                                            <span className="restaurant-card__meta-icon">
                                                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.61 3.42 2 2 0 0 1 3.6 1.21h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.78a16 16 0 0 0 6.29 6.29l.95-.95a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/>
                                                </svg>
                                            </span>
                                            {restaurant.tel}
                                        </span>
                                    )}
                                </div>

                                {/* distance badge, green pill: */}
                                <span className="restaurant-card__distance">
                                    {restaurant.realDistance
                                        ? `${restaurant.realDistance.toFixed(1)} mi away`
                                        : `${(restaurant.distance / 1609.34).toFixed(1)} mi away`}
                                </span>

                            </div>
                        ))}
                    </div>
                )}
            </div>
        )}
    </div>
)
}

export default Home
