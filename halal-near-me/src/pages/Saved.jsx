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

            {/* Page heading with a heart svg icon, and count badge like the reference: */}
            <div className="saved-header">
                {/* heart icon instead of png or emoji: */}
                <svg className="saved-header__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
                </svg>
                <h1 className="saved-header__title">Saved places</h1>
                {saved.length > 0 && (
                    <span className="saved-header__count">{saved.length} saved</span>
                )}
            </div>

            {/* subtitle that shows under the header: */}
            {saved.length > 0 && (
                <p className="saved-header__sub">Restaurants you tapped the heart on. Newest first.</p>
            )}

            {/* Empty state card in the middle with sign in prompt if needed: */}
            {saved?.length === 0 && (
                <div className="saved-empty">
                    {/* svg heart for empty state, looks way better than the png: */}
                    <svg className="saved-empty__heart" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
                    </svg>
                    <h2 className="saved-empty__title">Nothing saved yet</h2>
                    <p className="saved-empty__text">
                        Tap the save button on any restaurant to keep it here for later.
                    </p>
                    <Link to="/">
                        <button className="btn-primary">Find halal restaurants</button>
                    </Link>
                </div>
            )}

            {/* saved restaurant cards, using svg icons not emojis: */}
            <div className="saved-list">
                {saved.map(restaurant => (
                    <div key={restaurant.fsq_place_id} className="saved-card">

                        {/* left: restaurant info */}
                        <div className="saved-card__info">
                            <h3 className="saved-card__name">{restaurant.name}</h3>
                            <div className="saved-card__meta">
                                {restaurant.address && (
                                    <span className="saved-card__meta-item">
                                        {/* svg pin instead of emoji: */}
                                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>
                                        </svg>
                                        {restaurant.address}
                                        {restaurant.locality ? `, ${restaurant.locality}` : ''}
                                        {restaurant.postcode ? ` ${restaurant.postcode}` : ''}
                                    </span>
                                )}
                                {restaurant.phone && (
                                    <span className="saved-card__meta-item">
                                        {/* svg phone instead of emoji: */}
                                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.61 3.42 2 2 0 0 1 3.6 1.21h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.78a16 16 0 0 0 6.29 6.29l.95-.95a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/>
                                        </svg>
                                        {restaurant.phone}
                                    </span>
                                )}
                            </div>
                            {restaurant.distance && (
                                <span className="saved-card__distance">{restaurant.distance} mi away (when saved)</span>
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
