// LocationPrompt shown when user hasnt granted location yet, this is the landing page:

// these are the cuisine tiles, the photos live in public/images/cuisines so they load from our own site:
const CUISINES = [
    { name: 'Pakistani', img: '/images/cuisines/pakistani.jpg', alt: 'Pakistani karahi curry served with naan' },
    { name: 'Indian', img: '/images/cuisines/indian.jpg', alt: 'Indian biryani with lamb and rice' },
    { name: 'Turkish', img: '/images/cuisines/turkish.jpg', alt: 'Turkish adana kebab on flatbread' },
    { name: 'Lebanese', img: '/images/cuisines/lebanese.jpg', alt: 'Lebanese mezze platter' },
    { name: 'Shawarma', img: '/images/cuisines/shawarma.jpg', alt: 'a hand holding a chicken shawarma wrap' },
    { name: 'Arabic', img: '/images/cuisines/arabic.jpg', alt: 'roast chicken on spiced arabic rice' },
    { name: 'Burgers', img: '/images/cuisines/burgers.jpg', alt: 'gourmet burger with fries' },
    { name: 'Desserts', img: '/images/cuisines/desserts.jpg', alt: 'baklava with pistachios and tea' },
]

// onStart begins the location search, onOpenCity opens the city search modal:
function LocationPrompt({ onStart, onOpenCity }){
    return(
        <div className="landing">

            {/* top part, the headline and the main call to action, left aligned: */}
            <section className="landing__hero">

                <h1 className="landing__title">
                    Find halal food <span className="landing__title-accent">near you.</span>
                </h1>

                <p className="landing__sub">
                    Halal restaurants close to you, with distances and phone numbers. Save the ones you love.
                </p>

                {/* this is the main cta card, the whole card is one button so its easy to tap on a phone: */}
                <button className="landing__cta" onClick={onStart}>
                    <span className="landing__cta-icon">
                        {/* location icon using svg so no emoji needed: */}
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                            <circle cx="12" cy="10" r="3"/>
                        </svg>
                    </span>
                    <span className="landing__cta-text">
                        <strong>Find halal near me</strong>
                        <span>Tap to start, we'll ask for your location</span>
                    </span>
                    <span className="landing__cta-arrow">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                            <line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>
                        </svg>
                    </span>
                </button>

                {/* secondary option, this one opens the city modal instead of using gps: */}
                <button className="landing__city-link" onClick={onOpenCity}>
                    Or search a different city
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" width="14" height="14">
                        <line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>
                    </svg>
                </button>

            </section>

            {/* cuisine photo grid, tapping a tile starts the same location search
               (we cant filter by cuisine yet because the api doesnt support it): */}
            <section className="landing__cuisines">
                <h2 className="landing__eyebrow">What are you craving?</h2>

                <div className="cuisine-grid">
                    {CUISINES.map((c) => (
                        <button key={c.name} className="cuisine-tile" onClick={onStart} aria-label={`${c.name} food, find halal near me`}>
                            <img src={c.img} alt={c.alt} loading="lazy" />
                            <span className="cuisine-tile__label">{c.name}</span>
                        </button>
                    ))}
                </div>
            </section>

        </div>
    )
}

export default LocationPrompt
