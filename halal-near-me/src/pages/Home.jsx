import { useState, useEffect } from "react"

function Home(){

    // lets put some states:
    const [location, setLocation] = useState(null);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(true);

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

    if(loading) return <p>Getting your Location... 📍</p>
    if(error) return <p style={{ color: 'red' }} >{error}</p>

    return(
        <div>
            <h1>HalalNearMe 🌙</h1>
            <p>📍 Location found!</p>
            <p>Lat: {location.lat}</p>
            <p>Lng: {location.lng}</p>
        </div>
    )
}

export default Home