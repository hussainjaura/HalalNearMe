import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { useApp } from "../context/AppContext";
import '../styles/Saved.css'

function Saved() {

    // new way of saving saved restaurants and loading them from database:
    const { authFetch, isAuthenticated, saved, setSaved, showToast } = useApp();
    // if the list is already in memory from the home page then i dont show the loading screen at all:
    const [loading, setLoading] = useState(saved.length === 0);
    const [error, setError] = useState('');
    // ids being removed right now so the button cant be tapped twice:
    const [removingIds, setRemovingIds] = useState([]);
    // adding one to this runs the fetch again, this is what the try again button does:
    const [retryCount, setRetryCount] = useState(0);


    // useEffect to load restaurants from the database:
    useEffect(() => {

        // fetch from the database when user logs in:
        const fetchSaved = async () => {
            try {
                const res = await authFetch(`${import.meta.env.VITE_API_URL}/saved`)
                // 401 means the session expired, authFetch already signed the user out and shows the message:
                if(res.status === 401) return
                // before, a failed request still ran setSaved([]) which wiped the list and looked like nothing was saved:
                if(!res.ok) throw new Error(`status ${res.status}`)

                const data = await res.json()
                setSaved(data.restaurants || [])
                setError('')
            } catch (err) {
                // only show the error screen if we have nothing to show, otherwise keep the list we have:
                if(saved.length === 0) setError("We couldn't load your saved places.")
            } finally {
                setLoading(false)
            }
        }

        fetchSaved()

    }, [isAuthenticated, retryCount])


    // to remove restaurants:
    const removeRestaurant = async (fsq_place_id) => {
        if(removingIds.includes(fsq_place_id)) return
        setRemovingIds(prev => [...prev, fsq_place_id])

        try {
            // remove from database:
            const res = await authFetch(`${import.meta.env.VITE_API_URL}/saved/${fsq_place_id}`, {
                method: 'DELETE'
            })
            if(res.ok){
                // only take it off the screen once the database confirmed it, using prev so nothing gets overwritten:
                setSaved(prev => prev.filter(r => r.fsq_place_id !== fsq_place_id))
                showToast('Removed from saved.', 'info')
            } else if(res.status !== 401){
                showToast(`Couldn't remove it (error ${res.status}). Try again.`, 'error')
            }
        } catch(err) {
            showToast("Couldn't reach the server. Check your connection and try again.", 'error')
        } finally {
            setRemovingIds(prev => prev.filter(id => id !== fsq_place_id))
        }
    }



    if (loading) return <p className="msg-loading">Loading your saved places…</p>

    // nicer error screen with a button so the user isnt stuck:
    if (error) return (
        <div className="saved-page">
            <div className="saved-empty">
                <h2 className="saved-empty__title">Something went wrong</h2>
                <p className="saved-empty__text">{error} Check your connection and try again.</p>
                <button className="btn-primary" onClick={() => { setError(''); setLoading(true); setRetryCount(c => c + 1) }}>
                    Try again
                </button>
            </div>
        </div>
    )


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
                            <div className="saved-card__footer">
                                {restaurant.distance && (
                                    <span className="saved-card__distance">{restaurant.distance} mi away (when saved)</span>
                                )}
                                {/* same directions link as the home page cards, searches the name and address on google maps: */}
                                <a
                                    className="saved-card__directions"
                                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([restaurant.name, restaurant.address, restaurant.locality].filter(Boolean).join(', '))}`}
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

                        {/* remove button: */}
                        <div className="saved-card__actions">
                            <button
                                className="btn-danger"
                                onClick={() => removeRestaurant(restaurant.fsq_place_id)}
                                disabled={removingIds.includes(restaurant.fsq_place_id)}
                            >
                                {removingIds.includes(restaurant.fsq_place_id) ? 'Removing…' : 'Remove'}
                            </button>
                        </div>

                    </div>
                ))}
            </div>

        </div>
    )
}

export default Saved
