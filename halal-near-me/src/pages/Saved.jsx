import { useState } from "react"

function Saved() {
    
    const [saved, setSaved] = useState(() => {
        const savedData = localStorage.getItem('savedRestaurants');
        return savedData ? JSON.parse(savedData) : []
    })
    console.log(saved)

    // now we wanna implement a component to remove data:
    const removeRestaurant = (id) => {
        setSaved(saved.filter(r => r.fsq_place_id !== id))
        // remove from local storage as well:
        localStorage.removeItem('savedRestaurants', JSON.stringify(saved.filter(r => r.fsq_place_id !== id)));
    }


    return (
        <div>
            <h1>Saved Restaurants 🌙</h1>

            {saved.length === 0 && (<p>No saved restaurants yet! Go save some! ❤️</p>)}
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