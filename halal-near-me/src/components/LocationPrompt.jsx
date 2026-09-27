function LocationPrompt({onStart}){
    
    return(
        <div>
            <h3>Find Halal Near Me</h3>
            <p>tap to discover halal spots. We'd ask for your location first.</p>
            <button onClick={onStart}>Tap to Start</button>
        </div>
    )
}

export default LocationPrompt