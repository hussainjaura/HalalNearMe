// LocationPrompt shown when user hasnt granted location yet:
function LocationPrompt({ onStart }){
    return(
        // full page hero with food image grid in the background:
        <div className="location-hero">

            {/* left side - the main text and cta: */}
            <div className="location-hero__content">

                {/* eyebrow pill label above the headline: */}
                <p className="location-hero__eyebrow">Halal food near you</p>

                {/* big headline, hero-green clips the gradient to just the word halal: */}
                <h1 className="location-hero__title">
                    The last word on <span className="hero-green">halal.</span>
                </h1>

                <p className="location-hero__sub">
                    Find verified halal restaurants near you — quickly and without the guesswork.
                </p>

                {/* this is the main cta card that prompts for location: */}
                <div className="location-hero__cta-card">
                    {/* location icon using svg so no emoji needed: */}
                    <div className="location-hero__cta-icon">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                            <circle cx="12" cy="10" r="3"/>
                        </svg>
                    </div>
                    <div className="location-hero__cta-text">
                        <strong>Find halal near me</strong>
                        <span>Tap to discover spots within 5 miles. We'll ask for your location first.</span>
                    </div>
                    {/* the actual button that triggers location: */}
                    <button className="location-hero__cta-btn" onClick={onStart}>
                        Tap to start
                    </button>
                </div>

                {/* secondary link to search by city instead: */}
                <p className="location-hero__city-link">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="14" height="14">
                        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                        <circle cx="12" cy="10" r="3"/>
                    </svg>
                    Or search a different city
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="14" height="14">
                        <line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>
                    </svg>
                </p>

            </div>

            {/* right side - food photography grid: */}
            <div className="location-hero__images" aria-hidden="true">
                {/* this grid shows four food images to make the page feel premium,
                   using unsplash source for real food photography at no cost: */}
                <div className="food-grid">
                    <div className="food-grid__item food-grid__item--tall">
                        <img
                            src="https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=400&q=80"
                            alt="Pakistani curry"
                            loading="lazy"
                        />
                        <span className="food-grid__label">Pakistani</span>
                    </div>
                    <div className="food-grid__item">
                        <img
                            src="https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?w=400&q=80"
                            alt="Indian tandoori chicken"
                            loading="lazy"
                        />
                        <span className="food-grid__label">Indian</span>
                    </div>
                    <div className="food-grid__item">
                        <img
                            src="https://images.unsplash.com/photo-1529543544282-ea669407fca3?w=400&q=80"
                            alt="Lebanese mezze"
                            loading="lazy"
                        />
                        <span className="food-grid__label">Lebanese</span>
                    </div>
                    <div className="food-grid__item food-grid__item--wide">
                        <img
                            src="https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&q=80"
                            alt="Mediterranean food"
                            loading="lazy"
                        />
                        <span className="food-grid__label">Mediterranean</span>
                    </div>
                </div>
            </div>

        </div>
    )
}

export default LocationPrompt
