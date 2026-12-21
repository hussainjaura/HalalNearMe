import { Link } from "react-router-dom"
import '../styles/About.css'

// the three feature cards, icons are svg paths so the old png icons arent needed anymore:
const FEATURES = [
    {
        title: 'Near you',
        text: 'Uses your location to show halal spots close by, with the exact mileage so you know what you are committing to.',
        icon: <><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></>,
    },
    {
        title: 'Any city',
        text: 'Travelling or planning ahead? Search a city and get results for that area instead of where you are standing.',
        icon: <><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></>,
    },
    {
        title: 'Save favourites',
        text: 'Sign in to save the places you love. Your list is stored with your account and is there when you come back.',
        icon: <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>,
    },
]

function About(){
    return(
        <div className="about-page">
            {/* about page, rewritten for the green theme and with honest wording: */}

            {/* hero section: */}
            <div className="about-hero">
                <h1 className="about-hero__title">
                    Finding <span className="about-hero__accent">halal</span> shouldn't be a guessing game.
                </h1>
                <p className="about-hero__lead">
                    HalalNearMe helps you find halal restaurants around you, quickly and without the
                    hassle. Tap, browse, and save the places you want to go back to.
                </p>
            </div>

            {/* photo strip, these are the same photos as the landing page: */}
            <div className="about-photos">
                <img src="/images/cuisines/lebanese.jpg" alt="Lebanese mezze platter" loading="lazy" />
                <img src="/images/cuisines/turkish.jpg" alt="Turkish kebab on flatbread" loading="lazy" />
                <img src="/images/cuisines/desserts.jpg" alt="baklava with pistachios and tea" loading="lazy" />
            </div>

            {/* what we do section: */}
            <div className="about-section">
                <h2 className="about-section__title">What we do</h2>
                <p className="about-section__body">
                    We pull restaurant listings from a places database and show the halal ones near you.
                    You can use your current location, explore a different city, filter by distance and
                    save your favourites for later. No ads, no clutter, just restaurants.
                </p>
                {/* being upfront about where the data comes from so nobody thinks we check each place: */}
                <p className="about-note">
                    Listings come from a third party places database and are not individually
                    certified by us. If halal certification matters to you, it is always worth checking
                    with the restaurant directly.
                </p>
            </div>

            {/* three feature cards: */}
            <div className="about-features">
                {FEATURES.map((f) => (
                    <div key={f.title} className="about-feature">
                        <span className="about-feature__icon">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                {f.icon}
                            </svg>
                        </span>
                        <h3 className="about-feature__title">{f.title}</h3>
                        <p className="about-feature__text">{f.text}</p>
                    </div>
                ))}
            </div>

            <div className="about-divider" />

            {/* built by section: */}
            <div className="about-section">
                <h2 className="about-section__title">Built for the community</h2>
                <p className="about-section__body">
                    HalalNearMe is an independent project built to make halal food easier to find.
                    It's a work in progress, so feedback and suggestions are always welcome.
                </p>
            </div>

            {/* cta section: */}
            <div className="about-cta">
                <p className="about-cta__text">Ready to find your next halal meal?</p>
                <Link to="/">
                    <button className="btn-primary">Find restaurants near me</button>
                </Link>
            </div>

        </div>
    )
}

export default About
