import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { useApp } from "../context/AppContext";
import '../styles/Saved.css'

function Saved() {

    // new way of saving saved restaurants and loading them from database:
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const { authFetch, isAuthenticated, saved, setSaved } = useApp();


    // useEffect to load restaurants from local storage:
    useEffect(() => {

        // fetch from the database when user logs in:
        const fetchSaved = async () => {
            try {
                const res = await authFetch(`${import.meta.env.VITE_API_URL}/saved`)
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
        // remove from database:
        await authFetch(`${import.meta.env.VITE_API_URL}/saved/${fsq_place_id}`, {
            method: 'DELETE'
        })
        setSaved(saved.filter(r => r.fsq_place_id !== fsq_place_id))
    }



    if (loading) return <p className="msg-loading">Loading your saved places…</p>
    if (error) return <p className="msg-error" style={{ padding: '40px', textAlign: 'center' }}>{error}</p>


    return (
        <div className="saved-page">

            {/* Page heading and count badge: */}
            <div className="saved-header">
                <h1 className="saved-header__title">Saved places</h1>
                {saved.length > 0 && (
                    <span className="saved-header__count">{saved.length} saved</span>
                )}
            </div>

            {/* Empty state: */}
            {saved?.length === 0 && (
                <div className="saved-empty">
                    <img src="/saved.png" alt="" className="saved-empty__icon" />
                    <h2 className="saved-empty__title">Nothing saved yet</h2>
                    <p className="saved-empty__text">
                        Tap the save button on any restaurant to keep it here for later.
                    </p>
                    <Link to="/">
                        <button className="btn-primary">Find halal restaurants</button>
                    </Link>
                </div>
            )}

            {/* saved restaurant cards: */}
            <div className="saved-list">
                {saved.map(restaurant => (
                    <div key={restaurant.fsq_place_id} className="saved-card">

                        {/* Left: restaurant info */}
                        <div className="saved-card__info">
                            <h3 className="saved-card__name">{restaurant.name}</h3>
                            <div className="saved-card__meta">
                                {restaurant.address && (
                                    <span className="saved-card__meta-item">
                                        📍 {restaurant.address}
                                        {restaurant.locality ? `, ${restaurant.locality}` : ''}
                                        {restaurant.postcode ? ` ${restaurant.postcode}` : ''}
                                    </span>
                                )}
                                {restaurant.phone && (
                                    <span className="saved-card__meta-item">
                                        📞 {restaurant.phone}
                                    </span>
                                )}
                            </div>
                            {restaurant.distance && (
                                <p className="saved-card__distance">{restaurant.distance} miles away (when saved)</p>
                            )}
                        </div>

                        {/* remove button: */}
                        <div className="saved-card__actions">
                            <button
                                className="btn-danger"
                                onClick={() => removeRestaurant(restaurant.fsq_place_id)}
                            >
                                Remove
                            </button>
                        </div>

                    </div>
                ))}
            </div>

        </div>
    )
}

export default Saved
