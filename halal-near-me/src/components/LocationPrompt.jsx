// LocationPrompt shown when user hasn't granted location yet:
function LocationPrompt({ onStart }){
    return(
        <div className="home-hero">
            <p className="home-hero__eyebrow">Halal food near you</p>
            <h1 className="home-hero__title">Find halal restaurants wherever you are</h1>
            <p className="home-hero__sub">
                We'll use your location to show you the closest halal spots. Nothing is stored.
            </p>
            <div className="location-prompt">
                <img src="/location.png" alt="" className="location-prompt__icon" />
                <h2 className="location-prompt__title">Find Halal Near Me</h2>
                <p className="location-prompt__text">
                    Tap below and we'll ask for your location, then show you halal restaurants nearby.
                </p>
                <button className="btn-primary" onClick={onStart}>
                    Tap to start
                </button>
            </div>
        </div>
    )
}

export default LocationPrompt
