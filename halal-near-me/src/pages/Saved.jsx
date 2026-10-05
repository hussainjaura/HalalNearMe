import { useEffect, useState } from "react"
import { useApp } from "../context/AppContext";

function Saved() {
    
    // const [saved, setSaved] = useState(() => {
    //     const savedData = localStorage.getItem('savedRestaurants');
    //     return savedData ? JSON.parse(savedData) : []
    // })
    // console.log(saved)

    // new way of saving saved restaurants and loading them from database:
    const [saved, setSaved] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const { authFetch, isAuthenticated } = useApp();


    // useEffect to load restaurants from local storage:
    useEffect(() => {
        // if not logged in then display from local storage:
        if(!isAuthenticated){
            const savedData = localStorage.getItem('savedRestaurants');
            setSaved(savedData ? JSON.parse(savedData) : [])
            setLoading(false)
            return
        }

        // if user is logged in then fetch from the database:
        const fetchSaved = async () => {
            try {   
                const res = await authFetch('http://localhost:3000/saved')
                const data = await res.json()
                setSaved(data.restaurants || [])
                setLoading(false)
            } catch (err) {
                setError('Failed to load saved restaurants!')
                setLoading(false)
            }
        }

        fetchSaved()

    }, [isAuthenticated])


    // to remove restaurants:
    const removeRestaurant = async (fsq_place_id) => {
        if (!isAuthenticated) {
            // remove from localStorage:
            const updated = saved.filter(r => r.fsq_place_id !== fsq_place_id)
            setSaved(updated)
            localStorage.setItem('savedRestaurants', JSON.stringify(updated))
            return
        }

        // remove from database:
        await authFetch(`http://localhost:3000/saved/${fsq_place_id}`, {
            method: 'DELETE'
        })
        setSaved(saved.filter(r => r.fsq_place_id !== fsq_place_id))
    }



    if (loading) return <p>Loading saved restaurants...</p>
    if (error) return <p style={{color: 'red'}}>{error}</p>


    return (
        <div>
            <h1>Saved Restaurants 🌙</h1>

            {saved?.length === 0 && (<p>No saved restaurants yet! Go save some! ❤️</p>)}
            {saved.map(restaurant => (
                <div key={restaurant.fsq_place_id}>
                    <h3>{restaurant.name}</h3>
                    <p>📍 {restaurant.location?.address || 'Address not available'}</p>
                    {restaurant.tel && <p>📞 {restaurant.tel}</p>}
                    <button onClick={() => removeRestaurant(restaurant.fsq_place_id)} >❤️ Remove</button>
                </div>
            ))}
        </div>
    )
}

export default Saved