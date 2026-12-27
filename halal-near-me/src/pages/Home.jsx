import { useState, useEffect } from "react"
import { useApp } from "../context/AppContext";
import LocationPrompt from "../components/LocationPrompt";
import CitySearchModal from "../components/CitySearchModal";
import '../styles/Home.css'

// loading placeholder, a message plus six grey cards that shimmer:
function LoadingState({ message }){
    return(
        <div className="loading-state" role="status" aria-live="polite">
            <p className="loading-state__message">
                <span className="loading-state__spinner" aria-hidden="true"></span>
                {message}
            </p>
            <div className="restaurant-list">
                {[1, 2, 3, 4, 5, 6].map(n => (
                    <div key={n} className="restaurant-card skeleton-card" aria-hidden="true">
                        <div className="skeleton skeleton--title"></div>
                        <div className="skeleton skeleton--line"></div>
                        <div className="skeleton skeleton--line skeleton--short"></div>
                        <div className="skeleton skeleton--pill"></div>
                    </div>
                ))}
            </div>
        </div>
    )
}

function Home(){

    // lets put some states:
    const {location, setLocation, locationRequested, setLocationRequested, authFetch, isAuthenticated, saved, setSaved, setUserRealLocation, showToast} = useApp();
    const [restaurants, setRestaurants] = useState([]);
    const [searchLoading, setSearchLoading] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    // ids of restaurants that are being saved or removed right now, so a double tap cant send two requests:
    const [savingIds, setSavingIds] = useState([]);
    // these two go up by one when someone presses try again, the effects below listen to them so they run again,
    // one for the gps and one for the restaurant search so a retry only redoes the part that failed:
    const [geoAttempt, setGeoAttempt] = useState(0);
    const [searchAttempt, setSearchAttempt] = useState(0);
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


    // to save user location, sessionStorage here so it only lasts for this visit and a new visit asks again:
    useEffect(() => {
        if(location){
            sessionStorage.setItem('userLocation', JSON.stringify(location))
        }
    }, [location])

    useEffect(() => {
        // if location is not requested then return:
        if(!locationRequested) return
        // if we cant get users locations then:
        if(!navigator.geolocation){
            // this is a one off check that has to set the error here, so i turn the lint rule off for this line:
            // eslint-disable-next-line react-hooks/set-state-in-effect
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
            () => {
                setError('Please allow location access!');
                setLoading(false)
            }
        )
    // geoAttempt is here so the try again button can ask for the gps a second time:
    }, [locationRequested, geoAttempt])

    // now we are going to look out for restaurants:
    useEffect(() => {
        if(!location) return;

        // if the city changes again while this search is still running, the old answer must not land on top of the new one,
        // so the cleanup at the bottom flips this and every setState below checks it first:
        let cancelled = false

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
            if(cancelled) return
            if(realPos) setUserRealLocation(realPos)

            try {
                // fetch url
                const res = await fetch(
                    `${import.meta.env.VITE_API_URL}/api/restaurants?lat=${location.lat}&lng=${location.lng}`
                )

                if(cancelled) return

                if(!res.ok){
                    await res.text()
                    setError('Restaurant search is temporarily unavailable!')
                    setSearchLoading(false)
                    return
                }

                const data = await res.json();
                if(cancelled) return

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
                if(cancelled) return
                console.log('Error:', error)
                setError('Failed to fetch restaurants!')
                setSearchLoading(false)
            }
        }
        fetchRestaurants()
        return () => { cancelled = true }
    // this would run when location changes, or when try again is pressed:
    }, [location, searchAttempt])


    // now we will toggle the saved restaurant:
    const toggleSave = async (restaurant) => {
        if(!isAuthenticated){
            // toast instead of an alert box, looks better and doesnt block the page:
            showToast('Please sign in to save restaurants.', 'error')
            return
        }

        // already waiting on the server for this one so ignore the extra tap:
        if(savingIds.includes(restaurant.fsq_place_id)) return
        setSavingIds(prev => [...prev, restaurant.fsq_place_id])

        // logged in so save to database:
        const isAlreadySaved = saved.some(r => r.fsq_place_id === restaurant.fsq_place_id)

        // try catch is here because if the server is down fetch throws, before this it just did nothing:
        try {
            if(isAlreadySaved) {
                // delete from database:
                const delRes = await authFetch(`${import.meta.env.VITE_API_URL}/saved/${restaurant.fsq_place_id}`, {
                    method: 'DELETE'
                })
                // authFetch already handled the expired session, so only show an error for other failures:
                if(!delRes.ok){
                    if(delRes.status !== 401) showToast(`Couldn't remove it (error ${delRes.status}). Try again.`, 'error')
                    return
                }
                setSaved(prev => prev.filter(r => r.fsq_place_id !== restaurant.fsq_place_id))
                showToast('Removed from saved.', 'info')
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

                if(saveRes.ok) {
                    // using prev here so two quick saves dont overwrite each other:
                    setSaved(prev => [...prev, restaurant])
                    showToast('Saved!', 'success', { label: 'View saved', to: '/saved' })
                } else if(saveRes.status !== 401) {
                    // reading the error the server sent so the message says what actually went wrong:
                    const errBody = await saveRes.json().catch(() => ({}))

                    if(errBody.error === 'Already Saved!'){
                        // the database already has it but our list didnt (for example it saved on another tab),
                        // so i just add it to the list here so the heart matches the database:
                        setSaved(prev => prev.some(r => r.fsq_place_id === restaurant.fsq_place_id) ? prev : [...prev, restaurant])
                        showToast('That one was already in your saved places.', 'info')
                    } else {
                        showToast(`Couldn't save it: ${errBody.error || 'error ' + saveRes.status}`, 'error')
                    }
                }
            }
        } catch {
            showToast("Couldn't reach the server. Check your connection and try again.", 'error')
        } finally {
            // always free the button again whether it worked or not:
            setSavingIds(prev => prev.filter(id => id !== restaurant.fsq_place_id))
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
            // clearing any old error so the page isnt stuck on it while the gps is asked again:
            setError('')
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
            () => {
                // toast instead of alert, an alert box blocks the whole page:
                showToast('Please allow location access to use where you are.', 'error')
            }
            )
            return
        }

        // an empty search would just ask the map service for nothing, so i stop it here:
        const cleanName = (cityName || '').trim()
        if(!cleanName){
            showToast('Type a city name first.', 'error')
            return
        }

        try {
            // fetch the data for cities, encodeURIComponent is here so names with spaces or & in them dont break the url:
            const res = await fetch(
            `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(cleanName)}&format=json&limit=1`
            )
            const data = await res.json()
            // now get that restaurant data and filter it to fit
            if(data.length === 0){
                showToast('City not found, check the spelling and try again.', 'error')
                return
            }

            // a new city means any old error on the page is out of date:
            setError('')
            // parsing the data to setLocation:
            setLocation({ lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) })
            // close the modal:
            setIsModalOpen(false)

        } catch(err) {
            // before this it failed with nothing on the screen at all:
            console.log('Error:', err)
            showToast("Couldn't search for that city. Check your connection and try again.", 'error')
        }
    }

    // try again button on the error card, only redoes the bit that failed:
    const handleRetry = () => {
        setError('')
        if(!location){
            // the gps is what failed so ask for it again and show the loading cards:
            setLoading(true)
            setGeoAttempt(n => n + 1)
        } else {
            setSearchAttempt(n => n + 1)
        }
    }

    // filtered restaurants for users to select from the distance filter:
    const filteredRestaurants = restaurants.filter(r => {
        const distanceInMiles = r.distance / 1609.34

        return distanceInMiles <= selectedDistance
    })

    // while we wait for the gps i show grey placeholder cards instead of just text, feels faster:
    if(loading && locationRequested) return (
        <div className="page-container">
            <LoadingState message="Getting your location…" />
        </div>
    )

    return (
    <div className="page-container">

        {/* City search modal */}
        <CitySearchModal
            isOpen={isModalOpen}
            onClose={() => setIsModalOpen(false)}
            onCitySelect={handleCitySelect}
        />

        {/* If no location yet: show the hero + location prompt */}
        {/* onOpenCity is here so the "search a different city" link opens the same modal as the results page: */}
        {!location && !locationRequested ? (
            <LocationPrompt onStart={() => setLocationRequested(true)} onOpenCity={() => setIsModalOpen(true)} onCitySelect={handleCitySelect} />

        ) : error ? (
            // the error used to replace the whole page with no way out, now there are two buttons, retry or pick a city:
            <div className="home-empty" role="alert">
                <span className="home-empty__icon">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
                    </svg>
                </span>
                <p className="msg-error">{error}</p>
                <div className="home-empty__actions">
                    <button className="btn-primary" onClick={handleRetry}>Try again</button>
                    <button className="btn-ghost" onClick={() => setIsModalOpen(true)}>Search a city instead</button>
                </div>
            </div>

        ) : searchLoading ? (
            <LoadingState message="Searching for halal restaurants…" />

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
                        {filteredRestaurants.length} halal {filteredRestaurants.length === 1 ? 'spot' : 'spots'} found nearby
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
                        {/* simple search icon so the empty state isnt just plain text: */}
                        <span className="home-empty__icon">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
                            </svg>
                        </span>
                        <p>No restaurants found at this distance.</p>
                        <button className="btn-ghost" onClick={() => setSelectedDistance(Infinity)}>
                            Show all distances
                        </button>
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
                                        disabled={savingIds.includes(restaurant.fsq_place_id)}
                                        aria-label={isSaved(restaurant) ? 'Unsave restaurant' : 'Save restaurant'}
                                    >
                                        {/* filled when saved, outline when not: */}
                                        <svg width="16" height="16" viewBox="0 0 24 24" fill={isSaved(restaurant) ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
                                        </svg>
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

                                <div className="restaurant-card__footer">
                                    {/* distance badge, green pill: */}
                                    <span className="restaurant-card__distance">
                                        {restaurant.realDistance
                                            ? `${restaurant.realDistance.toFixed(1)} mi away`
                                            : `${(restaurant.distance / 1609.34).toFixed(1)} mi away`}
                                    </span>

                                    {/* directions link, this opens google maps with the name and address searched,
                                       so i dont need any new data from the backend for it: */}
                                    <a
                                        className="restaurant-card__directions"
                                        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([restaurant.name, restaurant.location?.address, restaurant.location?.locality].filter(Boolean).join(', '))}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                    >
                                        Directions
                                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                                            <line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>
                                        </svg>
                                    </a>
                                </div>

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
