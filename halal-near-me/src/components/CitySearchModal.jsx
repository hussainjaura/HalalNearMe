import { useState } from "react";
import '../styles/CitySearchModal.css'

// Popular UK cities shown as quick pick buttons
const popularCities = ['London', 'Birmingham', 'Manchester', 'Leeds', 'Glasgow', 'Liverpool', 'Bristol', 'Sheffield']

function CitySearchModal({ onClose, isOpen, onCitySelect }) {

    const [searchInput, setSearchInput] = useState('');

    // If modal is closed render nothing at all:
    if(!isOpen) return null

    return (
        // transparent backdrop covers the whole screen
        <div className="modal-backdrop">

            <div className="modal">

                {/* Heading + close button: */}
                <div className="modal__header">
                    <div>
                        <h2 className="modal__title">Search a city</h2>
                        <p className="modal__sub">We'll search for halal spots there instead of around you.</p>
                    </div>
                    <button className="modal__close" onClick={onClose} aria-label="Close">✕</button>
                </div>

                {/* use current GPS location option */}
                <div className="modal-location-row" onClick={() => { onCitySelect('current'); onClose() }}>
                    <span className="modal-location-row__icon">📍</span>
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
                        onKeyDown={(e) => { if(e.key === 'Enter') { onCitySelect(searchInput); onClose() }}}
                    />
                    <button
                        className="btn-primary"
                        onClick={() => { onCitySelect(searchInput); onClose() }}
                    >
                        Search
                    </button>
                </div>

            </div>
        </div>
    )
}

export default CitySearchModal;
