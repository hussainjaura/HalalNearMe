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

// these are the city tiles, search is what gets sent to the geocoder so i added the country where a name is shared by other places:
const CITIES = [
    { name: 'London', search: 'London UK', img: '/images/cities/london.jpg', alt: 'Tower Bridge in London' },
    { name: 'Birmingham', search: 'Birmingham UK', img: '/images/cities/birmingham.jpg', alt: 'aerial view of Digbeth in Birmingham' },
    { name: 'Manchester', search: 'Manchester UK', img: '/images/cities/manchester.jpg', alt: 'Manchester city centre skyline' },
    { name: 'Bradford', search: 'Bradford UK', img: '/images/cities/bradford.jpg', alt: 'City Hall and Centenary Square in Bradford' },
    { name: 'New York', search: 'New York', img: '/images/cities/newyork.jpg', alt: 'lower Manhattan skyline at night' },
    { name: 'Toronto', search: 'Toronto', img: '/images/cities/toronto.jpg', alt: 'CN Tower and the Toronto skyline' },
    { name: 'Chicago', search: 'Chicago', img: '/images/cities/chicago.jpg', alt: 'Chicago skyline' },
    { name: 'Dubai', search: 'Dubai', img: '/images/cities/dubai.jpg', alt: 'Dubai skyline at sunset' },
]

// the three steps for the how it works strip, icons are svg paths so no emojis:
const STEPS = [
    {
        title: 'Share your location',
        text: 'Allow location access, or type in any city if you are planning ahead.',
        icon: <><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></>,
    },
    {
        title: 'Browse nearby spots',
        text: 'See halal restaurants around you and filter them by distance.',
        icon: <><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></>,
    },
    {
        title: 'Save your favourites',
        text: 'Create a free account and keep the places you love in one list.',
        icon: <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>,
    },
]

// onStart begins the location search, onOpenCity opens the city search modal:
function LocationPrompt({ onStart, onOpenCity, onCitySelect }){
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

            {/* browse by city, these tiles skip the gps and search that city straight away: */}
            <section className="landing__cities">
                <h2 className="landing__eyebrow">Browse by city</h2>

                <div className="city-grid">
                    {CITIES.map((c) => (
                        <button key={c.name} className="city-tile" onClick={() => onCitySelect(c.search)} aria-label={`search halal restaurants in ${c.name}`}>
                            <img src={c.img} alt={c.alt} loading="lazy" />
                            <span className="city-tile__label">{c.name}</span>
                        </button>
                    ))}
                </div>
            </section>

            {/* how it works strip, keeps it simple with three steps: */}
            <section className="landing__how">
                <h2 className="landing__eyebrow">How it works</h2>

                <div className="how-grid">
                    {STEPS.map((s, i) => (
                        <div key={s.title} className="how-step">
                            <span className="how-step__icon">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    {s.icon}
                                </svg>
                            </span>
                            <div>
                                <p className="how-step__title">{i + 1}. {s.title}</p>
                                <p className="how-step__text">{s.text}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

        </div>
    )
}

export default LocationPrompt
