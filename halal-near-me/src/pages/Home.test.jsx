import { describe, it, expect } from 'vitest'
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Home from './Home'
import { renderWithApp, signIn } from '../test/helpers'
import { mockApi, setGeolocation, makeRestaurant, NEAR, FAR } from '../test/mockApi'

// gets through the landing page and waits for the results to show up:
async function startSearch() {
    await userEvent.click(screen.getByRole('button', { name: /^Find halal near me/ }))
    await screen.findByText(/halal spots? found nearby/)
}

describe('Home page: landing and search', () => {

    it('opens on the landing page and does not search by itself', () => {
        const api = mockApi()
        setGeolocation()
        renderWithApp(<Home />)
        expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Find halal food near you.')
        expect(api.callsTo('GET', '/api/restaurants')).toHaveLength(0)
    })

    it('tapping start asks for the location, searches with it and shows the results', async () => {
        const api = mockApi()
        setGeolocation({ latitude: 53.8, longitude: -1.55 })
        renderWithApp(<Home />)
        await startSearch()

        const [search] = api.callsTo('GET', '/api/restaurants')
        expect(search.url).toContain('lat=53.8')
        expect(search.url).toContain('lng=-1.55')
        expect(screen.getByText('Near Kebab House')).toBeInTheDocument()
        expect(screen.getByText('Far Curry Palace')).toBeInTheDocument()
        expect(screen.getByText(/2 halal spots found nearby/)).toBeInTheDocument()
        // the landing page is gone:
        expect(screen.queryByText('What are you craving?')).not.toBeInTheDocument()
    })

    it('a cuisine tile starts the same search', async () => {
        mockApi()
        setGeolocation()
        renderWithApp(<Home />)
        await userEvent.click(screen.getByRole('button', { name: 'Turkish food, find halal near me' }))
        expect(await screen.findByText('Near Kebab House')).toBeInTheDocument()
    })

    it('shows a message when location access is denied', async () => {
        mockApi()
        setGeolocation('denied')
        renderWithApp(<Home />)
        await userEvent.click(screen.getByRole('button', { name: /^Find halal near me/ }))
        expect(await screen.findByText('Please allow location access!')).toBeInTheDocument()
    })

    it('shows a message when the restaurant search is down', async () => {
        mockApi({ searchStatus: 500 })
        setGeolocation()
        renderWithApp(<Home />)
        await userEvent.click(screen.getByRole('button', { name: /^Find halal near me/ }))
        expect(await screen.findByText('Restaurant search is temporarily unavailable!')).toBeInTheDocument()
    })

    it('shows the singular "spot" for one result', async () => {
        mockApi({ restaurants: [NEAR] })
        setGeolocation()
        renderWithApp(<Home />)
        await startSearch()
        expect(screen.getByText(/1 halal spot found nearby/)).toBeInTheDocument()
    })
})

describe('Home page: city search', () => {

    it('a city tile geocodes the city and shows results for it', async () => {
        const api = mockApi()
        setGeolocation()
        renderWithApp(<Home />)
        await userEvent.click(screen.getByRole('button', { name: 'search halal restaurants in London' }))

        expect(await screen.findByText('Near Kebab House')).toBeInTheDocument()
        const [geocode] = api.callsTo('GET', 'nominatim')
        expect(geocode.url).toContain('q=London%20UK')
        // the restaurant search uses the coordinates nominatim gave back:
        const [search] = api.callsTo('GET', '/api/restaurants')
        expect(search.url).toContain('lat=51.5')
        expect(search.url).toContain('lng=-0.12')
    })

    it('tells the user when a city is not found and stays on the landing page', async () => {
        mockApi({ cityResults: [] })
        setGeolocation()
        renderWithApp(<Home />)
        await userEvent.click(screen.getByRole('button', { name: 'search halal restaurants in Dubai' }))

        // it is a toast now, not a blocking alert box:
        expect(await screen.findByText('City not found, check the spelling and try again.')).toBeInTheDocument()
        expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Find halal food near you.')
    })

    it('the "or search a different city" link opens the modal and picking a city searches it', async () => {
        const api = mockApi()
        setGeolocation()
        renderWithApp(<Home />)
        await userEvent.click(screen.getByRole('button', { name: /Or search a different city/ }))
        expect(screen.getByText('Search a city')).toBeInTheDocument()

        await userEvent.click(screen.getByRole('button', { name: 'Leeds' }))
        expect(await screen.findByText('Near Kebab House')).toBeInTheDocument()
        expect(api.callsTo('GET', 'nominatim')[0].url).toContain('q=Leeds')
        // modal closed itself:
        expect(screen.queryByText('Search a city')).not.toBeInTheDocument()
    })

    it('"search a different city" on the results page opens the modal again', async () => {
        mockApi()
        setGeolocation()
        renderWithApp(<Home />)
        await startSearch()
        await userEvent.click(screen.getByRole('button', { name: 'Search a different city' }))
        expect(screen.getByText('Search a city')).toBeInTheDocument()
    })
})

describe('Home page: distance filter', () => {

    it('filters by distance and can go back to all', async () => {
        mockApi()
        setGeolocation()
        renderWithApp(<Home />)
        await startSearch()

        // near is about 0.5 miles and far is about 3.7 miles:
        await userEvent.click(screen.getByRole('button', { name: 'Within 1 mi' }))
        expect(screen.getByText('Near Kebab House')).toBeInTheDocument()
        expect(screen.queryByText('Far Curry Palace')).not.toBeInTheDocument()
        expect(screen.getByText(/1 halal spot found nearby/)).toBeInTheDocument()

        await userEvent.click(screen.getByRole('button', { name: 'Within 5 mi' }))
        expect(screen.getByText('Far Curry Palace')).toBeInTheDocument()

        await userEvent.click(screen.getByRole('button', { name: 'Within 1 mi' }))
        await userEvent.click(screen.getByRole('button', { name: 'All distances' }))
        expect(screen.getByText(/2 halal spots found nearby/)).toBeInTheDocument()
    })

    it('shows an empty state with a way back when nothing is that close', async () => {
        mockApi({ restaurants: [FAR] })
        setGeolocation()
        renderWithApp(<Home />)
        await startSearch()

        await userEvent.click(screen.getByRole('button', { name: 'Within 1 mi' }))
        expect(screen.getByText('No restaurants found at this distance.')).toBeInTheDocument()

        await userEvent.click(screen.getByRole('button', { name: 'Show all distances' }))
        expect(screen.getByText('Far Curry Palace')).toBeInTheDocument()
    })

    it('shows the distance and a google maps directions link on each card', async () => {
        mockApi({ restaurants: [NEAR] })
        setGeolocation()
        renderWithApp(<Home />)
        await startSearch()

        const card = screen.getByText('Near Kebab House').closest('.restaurant-card')
        expect(within(card).getByText('0.5 mi away')).toBeInTheDocument()
        const link = within(card).getByRole('link', { name: /Directions/ })
        expect(link.getAttribute('href')).toContain('https://www.google.com/maps/search/?api=1&query=')
        expect(decodeURIComponent(link.getAttribute('href'))).toContain('Near Kebab House, 1 High Street, Leeds')
        expect(link).toHaveAttribute('target', '_blank')
        expect(link).toHaveAttribute('rel', expect.stringContaining('noopener'))
    })
})

describe('Home page: saving restaurants', () => {

    it('asks a signed out user to sign in and sends nothing', async () => {
        const api = mockApi({ restaurants: [NEAR] })
        setGeolocation()
        renderWithApp(<Home />)
        await startSearch()

        await userEvent.click(screen.getByRole('button', { name: 'Save restaurant' }))
        expect(await screen.findByRole('status')).toHaveTextContent('Please sign in to save restaurants.')
        expect(api.callsTo('POST', '/saved')).toHaveLength(0)
    })

    it('saves a restaurant: sends the right data, fills the heart, shows the toast with a link', async () => {
        signIn()
        const api = mockApi({ restaurants: [NEAR] })
        setGeolocation()
        renderWithApp(<Home />)
        await startSearch()

        await userEvent.click(screen.getByRole('button', { name: 'Save restaurant' }))

        const toast = await screen.findByRole('status')
        expect(toast).toHaveTextContent('Saved!')
        expect(within(toast).getByRole('link', { name: 'View saved' })).toHaveAttribute('href', '/saved')
        expect(screen.getByRole('button', { name: 'Unsave restaurant' })).toBeInTheDocument()

        const [post] = api.callsTo('POST', '/saved')
        expect(post.headers.Authorization).toBe('Bearer test-token')
        expect(post.body).toEqual({
            fsq_place_id: 'near-1',
            name: 'Near Kebab House',
            address: '1 High Street',
            postcode: 'LS1 1AA',
            locality: 'Leeds',
            phone: '0113 000 1111',
            distance: 0.5,
        })
    })

    it('shows a restaurant as already saved when the database says so', async () => {
        signIn()
        mockApi({ restaurants: [NEAR, FAR], saved: [{ fsq_place_id: 'near-1', name: 'Near Kebab House' }] })
        setGeolocation()
        renderWithApp(<Home />)
        await startSearch()

        const nearCard = screen.getByText('Near Kebab House').closest('.restaurant-card')
        const farCard = screen.getByText('Far Curry Palace').closest('.restaurant-card')
        await waitFor(() => expect(within(nearCard).getByRole('button', { name: 'Unsave restaurant' })).toBeInTheDocument())
        expect(within(farCard).getByRole('button', { name: 'Save restaurant' })).toBeInTheDocument()
    })

    it('unsaving sends a delete for that restaurant and empties the heart', async () => {
        signIn()
        const api = mockApi({ restaurants: [NEAR], saved: [{ fsq_place_id: 'near-1', name: 'Near Kebab House' }] })
        setGeolocation()
        renderWithApp(<Home />)
        await startSearch()

        await userEvent.click(await screen.findByRole('button', { name: 'Unsave restaurant' }))
        expect(await screen.findByText('Removed from saved.')).toBeInTheDocument()
        expect(screen.getByRole('button', { name: 'Save restaurant' })).toBeInTheDocument()
        expect(api.callsTo('DELETE', '/saved/near-1')).toHaveLength(1)
    })

    it('a double tap only sends one request', async () => {
        signIn()
        // slow server so the second tap lands while the first is still waiting:
        const api = mockApi({ restaurants: [NEAR], postDelay: 100 })
        setGeolocation()
        renderWithApp(<Home />)
        await startSearch()

        const heart = screen.getByRole('button', { name: 'Save restaurant' })
        await userEvent.click(heart)
        expect(heart).toBeDisabled()
        await userEvent.click(heart)

        await screen.findByText('Saved!')
        expect(api.callsTo('POST', '/saved')).toHaveLength(1)
        // and the heart is usable again afterwards:
        expect(screen.getByRole('button', { name: 'Unsave restaurant' })).toBeEnabled()
    })

    it('shows the server error and leaves the heart empty when saving fails', async () => {
        signIn()
        mockApi({ restaurants: [NEAR], postStatus: 500, postBody: { error: 'Something went wrong!' } })
        setGeolocation()
        renderWithApp(<Home />)
        await startSearch()

        await userEvent.click(screen.getByRole('button', { name: 'Save restaurant' }))
        expect(await screen.findByRole('status')).toHaveTextContent("Couldn't save it: Something went wrong!")
        expect(screen.getByRole('button', { name: 'Save restaurant' })).toBeEnabled()
    })

    it('says the server cannot be reached when the network is down', async () => {
        signIn()
        const api = mockApi({ restaurants: [NEAR] })
        setGeolocation()
        renderWithApp(<Home />)
        await startSearch()

        api.state.networkDown = true
        await userEvent.click(screen.getByRole('button', { name: 'Save restaurant' }))
        expect(await screen.findByRole('status')).toHaveTextContent("Couldn't reach the server")
        expect(screen.getByRole('button', { name: 'Save restaurant' })).toBeEnabled()
    })

    it('syncs the heart when the server says it is already saved', async () => {
        signIn()
        mockApi({ restaurants: [NEAR], postStatus: 400, postBody: { error: 'Already Saved!' } })
        setGeolocation()
        renderWithApp(<Home />)
        await startSearch()

        await userEvent.click(screen.getByRole('button', { name: 'Save restaurant' }))
        expect(await screen.findByRole('status')).toHaveTextContent('already in your saved places')
        expect(screen.getByRole('button', { name: 'Unsave restaurant' })).toBeInTheDocument()
    })

    it('an expired token signs the user out instead of failing silently', async () => {
        signIn()
        mockApi({ restaurants: [NEAR], postStatus: 401, postBody: { error: 'Invalid token!' } })
        setGeolocation()
        renderWithApp(<Home />)
        await startSearch()

        await userEvent.click(screen.getByRole('button', { name: 'Save restaurant' }))
        expect(await screen.findByRole('status')).toHaveTextContent('Your session expired, please sign in again.')
        expect(localStorage.getItem('token')).toBeNull()
    })

    it('keeps a restaurant in the list when removing it fails', async () => {
        signIn()
        mockApi({ restaurants: [NEAR], saved: [makeRestaurant()], deleteStatus: 500 })
        setGeolocation()
        renderWithApp(<Home />)
        await startSearch()

        await userEvent.click(await screen.findByRole('button', { name: 'Unsave restaurant' }))
        expect(await screen.findByRole('status')).toHaveTextContent("Couldn't remove it (error 500)")
        expect(screen.getByRole('button', { name: 'Unsave restaurant' })).toBeInTheDocument()
    })
})

// a geolocation that is denied until the test flips allow to true:
function flipGeolocation() {
    const control = { allow: false }
    const getCurrentPosition = (ok, fail) => {
        if (control.allow) ok({ coords: { latitude: 53.8, longitude: -1.55 } })
        else fail({ code: 1 })
    }
    Object.defineProperty(navigator, 'geolocation', { value: { getCurrentPosition }, configurable: true })
    return control
}

describe('Home page: errors are not a dead end', () => {

    it('denied location shows try again and search a city instead', async () => {
        mockApi()
        flipGeolocation()
        renderWithApp(<Home />)
        await userEvent.click(screen.getByRole('button', { name: /^Find halal near me/ }))
        expect(await screen.findByText('Please allow location access!')).toBeInTheDocument()
        expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument()
        expect(screen.getByRole('button', { name: 'Search a city instead' })).toBeInTheDocument()
    })

    it('try again asks for the location a second time and shows the results when it works', async () => {
        mockApi()
        const geo = flipGeolocation()
        renderWithApp(<Home />)
        await userEvent.click(screen.getByRole('button', { name: /^Find halal near me/ }))
        await screen.findByText('Please allow location access!')

        geo.allow = true
        await userEvent.click(screen.getByRole('button', { name: 'Try again' }))
        expect(await screen.findByText('Near Kebab House')).toBeInTheDocument()
        expect(screen.queryByText('Please allow location access!')).not.toBeInTheDocument()
    })

    it('try again after the search was down searches again with the same place', async () => {
        const api = mockApi({ searchStatus: 500 })
        setGeolocation()
        renderWithApp(<Home />)
        await userEvent.click(screen.getByRole('button', { name: /^Find halal near me/ }))
        await screen.findByText('Restaurant search is temporarily unavailable!')

        api.state.searchStatus = 200
        await userEvent.click(screen.getByRole('button', { name: 'Try again' }))
        expect(await screen.findByText('Near Kebab House')).toBeInTheDocument()
        expect(api.callsTo('GET', '/api/restaurants')).toHaveLength(2)
    })

    it('search a city instead gets you out of the error', async () => {
        const api = mockApi({ searchStatus: 500 })
        setGeolocation()
        renderWithApp(<Home />)
        await userEvent.click(screen.getByRole('button', { name: /^Find halal near me/ }))
        await screen.findByText('Restaurant search is temporarily unavailable!')

        api.state.searchStatus = 200
        await userEvent.click(screen.getByRole('button', { name: 'Search a city instead' }))
        await userEvent.click(screen.getByRole('button', { name: 'Leeds' }))
        expect(await screen.findByText('Near Kebab House')).toBeInTheDocument()
        expect(screen.queryByText('Restaurant search is temporarily unavailable!')).not.toBeInTheDocument()
    })
})

describe('Home page: city search edge cases', () => {

    it('an empty city search does not call the map service and the modal stays', async () => {
        const api = mockApi()
        setGeolocation()
        renderWithApp(<Home />)
        await startSearch()
        await userEvent.click(screen.getByRole('button', { name: 'Search a different city' }))
        await userEvent.click(screen.getByRole('button', { name: 'Search' }))
        expect(api.callsTo('GET', 'nominatim')).toHaveLength(0)
        expect(screen.getByRole('dialog')).toBeInTheDocument()
    })

    it('a city lookup that fails tells the user instead of doing nothing', async () => {
        const api = mockApi()
        setGeolocation()
        renderWithApp(<Home />)
        await startSearch()

        api.state.networkDown = true
        await userEvent.click(screen.getByRole('button', { name: 'Search a different city' }))
        await userEvent.click(screen.getByRole('button', { name: 'Leeds' }))
        expect(await screen.findByText(/Couldn't search for that city/)).toBeInTheDocument()
    })

    it('a city with a space in it is encoded in the url', async () => {
        const api = mockApi()
        setGeolocation()
        renderWithApp(<Home />)
        await startSearch()
        await userEvent.click(screen.getByRole('button', { name: 'Search a different city' }))
        await userEvent.type(screen.getByPlaceholderText('Type a city...'), 'Milton Keynes & Co')
        await userEvent.click(screen.getByRole('button', { name: 'Search' }))
        const [geocode] = api.callsTo('GET', 'nominatim')
        expect(geocode.url).toContain('q=Milton%20Keynes%20%26%20Co')
    })

    it('using the current location when it is denied shows a toast, not an alert box', async () => {
        mockApi()
        setGeolocation()
        renderWithApp(<Home />)
        await startSearch()
        setGeolocation('denied')
        await userEvent.click(screen.getByRole('button', { name: 'Search a different city' }))
        await userEvent.click(screen.getByText('Use my current location'))
        expect(await screen.findByText('Please allow location access to use where you are.')).toBeInTheDocument()
    })
})

