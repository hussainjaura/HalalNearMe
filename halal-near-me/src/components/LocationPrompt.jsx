// LocationPrompt shown when user hasn't granted location yet:
function LocationPrompt({ onStart }){
    return(
        // full-screen hero section with radial glow background:
        <div className="location-hero">

            {/* decorative crescent watermark top right: */}
            <span className="location-hero__crescent" aria-hidden="true">☽</span>

            {/* eyebrow label: */}
            <p className="location-hero__eyebrow">Halal food near you</p>

            {/* big headline, hero green class clips the gradient to the text: */}
            <h1 className="location-hero__title">
                Find <span className="hero-green">Halal</span> restaurants<br />wherever you are
            </h1>

            <p className="location-hero__sub">
                We'll use your location to show you the closest halal spots. Nothing is stored.
            </p>

            {/* cta card wrapping the action button: */}
            <div className="location-hero__card">
                <img src="/location.png" alt="" className="location-hero__icon" />
                <h2 className="location-hero__card-title">Find Halal Near Me</h2>
                <p className="location-hero__card-text">
                    Tap below and we'll ask for your location, then show you halal restaurants nearby.
                </p>

                {/* bigger, full-width cta button: */}
                <button className="location-hero__cta" onClick={onStart}>
                    📍 Share my location
                </button>

                {/* reassurance line under the button: */}
                <span className="location-hero__trust">Your location is never stored or shared.</span>
            </div>

        </div>
    )
}

export default LocationPrompt
