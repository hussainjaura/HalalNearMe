import { useState, useEffect } from "react"
import { useApp } from "../context/AppContext";
import LocationPrompt from "../components/LocationPrompt";
import CitySearchModal from "../components/CitySearchModal";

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

        
    // the next feature we are goign to implement is that we will have the filter distance and then each restaurant should show far it is
    // from our live location!  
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
                // add this BEFORE the fetch:
                // console.log('API Key:', import.meta.env.VITE_FOURSQUARE_API_KEY)
                const res = await fetch(
                    `http://localhost:3000/api/restaurants?lat=${location.lat}&lng=${location.lng}`
                )

                console.log('Response Status:', res.status)

                const data = await res.json();
                console.log('Data Recieved:', data)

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
                    // this distance should be the distance from the live locations in MILES
                    distance: restaurant.realDistance ? parseFloat(restaurant.realDistance.toFixed(2)) : parseFloat((restaurant.distance / 1609.34).toFixed(2))
                })
            })
            setSaved([...saved, restaurant])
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

        } catch(err) {
            console.log('Error:', err)
            setSearchLoading(false)
        }
    }

    // filtered restaurants for users to select from the distance filter:
    console.log('restaurants state:', restaurants.length)
    const filteredRestaurants = restaurants.filter(r => {
        const distanceInMiles = r.distance / 1609.34
        console.log('distance in miles:', distanceInMiles, 'selected:', selectedDistance)

        return distanceInMiles <= selectedDistance
    })

    if(loading && locationRequested) return <p>Getting your Location... 📍</p>
    if(error) return <p style={{ color: 'red' }} >{error}</p>


    return (
    <div>
        <h1>HalalNearMe 🌙</h1>

        <button onClick={() => setIsModalOpen(true)}>
            🔍 Search a different city
        </button>

        <CitySearchModal
            isOpen={isModalOpen}
            onClose={() => setIsModalOpen(false)}
            onCitySelect={handleCitySelect}
        />

        {/* Changed this into one clean block: */}
        {!location && !locationRequested ? (
            // no location at all so show the prompt
            <LocationPrompt onStart={() => setLocationRequested(true)} />
        ) : searchLoading ? (
            // fetching restaurants so show loading
            <p>Searching for halal restaurants... 🔍</p>
        ) : (
            // have results so show them
            <div>
                {/* we need to implement the sort by distance feature now: */}
                <div>
                    {distances.map(distance => (
                        // passing down the distance as prop to its parent element:
                        // if distance is all then all restaurants should be shown otherwise the distance selected:
                        <button key={distance} onClick={() => {setSelectedDistance(distance === 'All' ? Infinity : distance)}} >{distance} miles</button>
                    ))}
                </div>
                    
                
                {filteredRestaurants.map(restaurant => (
                    <div key={restaurant.fsq_place_id}>
                        <h3>{restaurant.name}</h3>
                        <p>📍 {restaurant.location?.address || 'Address not available'}</p>
                        <p>📍 {restaurant.location?.postcode || 'Postcode not available'}</p>
                        <p>📍 {restaurant.location?.locality || 'Locality not available'}</p>
                        {/* we are going to change this and get miles here: */}
                        {/* to get the distance from user to restaurant and if the realDistance doesnt exist then convert from meters to miles: */}
                        <p>🚶 {restaurant.realDistance 
                            ? `${restaurant.realDistance.toFixed(1)} miles away` 
                            : `${(restaurant.distance / 1609.34).toFixed(1)} miles away`}
                        </p>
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