import { useState } from "react";


const popularCities = ['London', 'Birmingham', 'Manchester', 'Leeds', 'Glasgow', 'Liverpool', 'Bristol', 'Sheffield']

function CitySearchModal({ onClose, isOpen, onCitySelect }) {

    const [searchInput, setSearchInput] = useState('');


    // if the modal is close then render nothing:
    if(!isOpen) return null


    return (
        <div>
            {/* white popup box */}
            <div>
                <button onClick={onClose}>X</button>
                <h2>Search a different city</h2>
                <p>We'll search for halal spots there instead of around you.</p>

                {/* use current location */}
                <div onClick={() => { onCitySelect('current'); onClose() }}>
                    📍 Use my current location
                </div>

                {/* popular cities */}
                <p>POPULAR</p>
                <div>
                    {popularCities.map(city => (
                        <button key={city} onClick={() => { onCitySelect(city); onClose() }}>
                            {city}
                        </button>
                    ))}
                </div>

                {/* search input */}
                <p>SEARCH ANY CITY</p>
                <input 
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    placeholder="Type a city..."
                />
                <button onClick={() => { onCitySelect(searchInput); onClose() }}>Search</button>
            </div>
        </div>
    )
}

export default CitySearchModal;