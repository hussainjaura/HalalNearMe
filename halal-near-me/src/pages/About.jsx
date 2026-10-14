import { Link } from "react-router-dom"
import '../styles/About.css'

function About(){
    return(
        <div className="about-page">
            {/* About page to make the webpage look professional: */}

            {/* Hero section: */}
            <div className="about-hero">
                <h1 className="about-hero__title">
                    Finding <span className="about-hero__accent">halal</span> shouldn't be a guessing game.
                </h1>
                <p className="about-hero__lead">
                    HalalNearMe helps you discover verified halal restaurants in your area —
                    quickly, honestly, and without the uncertainty. Just tap, search, and eat with confidence.
                </p>
            </div>

            <div className="about-divider" />

            {/* What we do section: */}
            <div className="about-section">
                <h2 className="about-section__title">What we do</h2>
                <p className="about-section__body">
                    We pull live restaurant data from trusted sources and surface the ones near you.
                    You can search your current location, explore a different city, filter by distance,
                    and save your favourites for later. No ads, no clutter — just restaurants.
                </p>
            </div>

            {/* Three feature cards: */}
            <div className="about-features">
                <div className="about-feature">
                    <img src="/location.png" alt="Near you" className="about-feature__icon-img" />
                    <h3 className="about-feature__title">Near you</h3>
                    <p className="about-feature__text">
                        Uses your GPS to show halal spots within walking or driving distance,
                        with exact mileage so you know what you're committing to.
                    </p>
                </div>
                <div className="about-feature">
                    <img src="/city.png" alt="Any city" className="about-feature__icon-img" />
                    <h3 className="about-feature__title">Any city</h3>
                    <p className="about-feature__text">
                        Travelling or planning ahead? Search any UK city and get results
                        for that area instead of your current location.
                    </p>
                </div>
                <div className="about-feature">
                    <img src="/saved.png" alt="Save favourites" className="about-feature__icon-img" />
                    <h3 className="about-feature__title">Save favourites</h3>
                    <p className="about-feature__text">
                        Sign in to save places you love. Your list is stored securely and
                        available whenever you come back.
                    </p>
                </div>
            </div>

            <div className="about-divider" />

            {/* Built by section: */}
            <div className="about-section">
                <h2 className="about-section__title">Built for the community</h2>
                <p className="about-section__body">
                    HalalNearMe is an independent project built to make halal food easier to find
                    across the UK. It's a work in progress — feedback and suggestions are always welcome.
                </p>
            </div>

            {/* CTA SECTION: */}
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
