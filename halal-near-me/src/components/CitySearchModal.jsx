import { useState, useEffect } from "react";
import '../styles/CitySearchModal.css'

// Popular UK cities shown as quick pick buttons
const popularCities = ['London', 'Birmingham', 'Manchester', 'Leeds', 'Glasgow', 'Liverpool', 'Bristol', 'Sheffield']

function CitySearchModal({ onClose, isOpen, onCitySelect }) {

    const [searchInput, setSearchInput] = useState('');

    // pressing escape closes the modal like on every other site, this is above the return null on purpose
    // because hooks have to run in the same order every time:
    useEffect(() => {
        if(!isOpen) return
        const onKey = (e) => { if(e.key === 'Escape') onClose() }
        document.addEventListener('keydown', onKey)
        return () => document.removeEventListener('keydown', onKey)
    }, [isOpen, onClose])

    // If modal is closed render nothing at all:
    if(!isOpen) return null

    // empty or spaces only searches do nothing and the modal stays open so you can type again:
    const submitSearch = () => {
        if(!searchInput.trim()) return
        onCitySelect(searchInput)
        onClose()
    }

    return (
        // transparent backdrop covers the whole screen
        // clicking the dark area closes it, the click on the modal itself is stopped so it doesnt count as a backdrop click:
        <div className="modal-backdrop" onClick={onClose}>

            <div className="modal" role="dialog" aria-modal="true" aria-label="Search a city" onClick={(e) => e.stopPropagation()}>

                {/* Heading + close button: */}
                <div className="modal__header">
                    <div>
                        <h2 className="modal__title">Search a city</h2>
                        <p className="modal__sub">We'll search for halal spots there instead of around you.</p>
                    </div>
                    <button className="modal__close" onClick={onClose} aria-label="Close">
                        {/* svg cross instead of the emoji style character: */}
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                        </svg>
                    </button>
                </div>

                {/* use current GPS location option */}
                <div className="modal-location-row" onClick={() => { onCitySelect('current'); onClose() }}>
                    <span className="modal-location-row__icon">
                        {/* svg pin, same one as the results page uses: */}
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>
                        </svg>
                    </span>
                    <span className="modal-location-row__text">Use my current location</span>
                </div>

                {/*popular city quick picks */}
                <p className="modal-section-label">Popular</p>
                <div className="modal-cities">
                    {popularCities.map(city => (
                        <button
                            key={city}
                            className="modal-city-btn"
                            onClick={() => { onCitySelect(city); onClose() }}
                        >
                            {city}
                        </button>
                    ))}
                </div>

                {/* Free text city search */}
                <p className="modal-section-label">Search any city</p>
                <div className="modal-search-row">
                    <input
                        className="input"
                        value={searchInput}
                        onChange={(e) => setSearchInput(e.target.value)}
                        placeholder="Type a city..."
                        onKeyDown={(e) => { if(e.key === 'Enter') submitSearch() }}
                    />
                    <button
                        className="btn-primary"
                        onClick={submitSearch}
                    >
                        Search
                    </button>
                </div>

            </div>
        </div>
    )
}

export default CitySearchModal;
