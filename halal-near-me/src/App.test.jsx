import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from './App'
import { AppProvider } from './context/AppContext'
import { signIn } from './test/helpers'
import { mockApi, setGeolocation } from './test/mockApi'

// app has its own BrowserRouter so the tests move around by changing the real url:
function renderAt(path) {
    window.history.pushState({}, '', path)
    return render(<AppProvider><App /></AppProvider>)
}

beforeEach(() => {
    window.history.pushState({}, '', '/')
    setGeolocation()
})

describe('App: signed out', () => {

    it('opens on the landing page with sign in and sign up in the navbar', () => {
        mockApi()
        renderAt('/')
        expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Find halal food near you.')
        const nav = screen.getByRole('navigation')
        expect(within(nav).getByRole('link', { name: 'Sign in' })).toHaveAttribute('href', '/signin')
        expect(within(nav).getByRole('link', { name: /Sign up/ })).toHaveAttribute('href', '/signup')
        // no saved link until you are signed in:
        expect(within(nav).queryByRole('link', { name: /Saved/ })).not.toBeInTheDocument()
    })

    it('the saved page is protected and sends you to sign in', () => {
        mockApi()
        renderAt('/saved')
        expect(screen.getByRole('heading', { name: 'Welcome back' })).toBeInTheDocument()
        expect(window.location.pathname).toBe('/signin')
    })

    it('shows the brand logo in the navbar and footer', () => {
        mockApi()
        renderAt('/')
        const logos = screen.getAllByAltText('HalalNearMe')
        expect(logos.length).toBeGreaterThanOrEqual(2)
        for (const logo of logos) expect(logo).toHaveAttribute('src', '/logo.png')
    })

    it('the about page opens from the navbar', async () => {
        mockApi()
        renderAt('/')
        await userEvent.click(within(screen.getByRole('navigation')).getByRole('link', { name: 'About' }))
        expect(await screen.findByRole('heading', { name: 'Near you' })).toBeInTheDocument()
        expect(window.location.pathname).toBe('/about')
    })

    it('the sign up page loads', () => {
        mockApi()
        renderAt('/signup')
        expect(screen.getByRole('heading', { name: 'Create an account' })).toBeInTheDocument()
    })
})

describe('App: signed in', () => {

    it('greets the user and shows how many places are saved on the navbar', async () => {
        signIn()
        mockApi({ saved: [{ fsq_place_id: 'a', name: 'A' }, { fsq_place_id: 'b', name: 'B' }, { fsq_place_id: 'c', name: 'C' }] })
        renderAt('/')

        const nav = screen.getByRole('navigation')
        expect(within(nav).getByText('Hi, Test')).toBeInTheDocument()
        const savedLink = within(nav).getByRole('link', { name: /Saved/ })
        await waitFor(() => expect(within(savedLink).getByText('3')).toBeInTheDocument())
    })

    it('has no count bubble when nothing is saved', async () => {
        signIn()
        const api = mockApi({ saved: [] })
        renderAt('/')
        await waitFor(() => expect(api.callsTo('GET', '/saved')).toHaveLength(1))
        const savedLink = within(screen.getByRole('navigation')).getByRole('link', { name: 'Saved' })
        expect(savedLink.querySelector('.navbar__badge')).toBeNull()
    })

    it('opens the saved page and shows the saved places', async () => {
        signIn()
        mockApi({ saved: [{ fsq_place_id: 's1', name: 'Saved Shawarma', address: '2 Market Road', distance: '0.8' }] })
        renderAt('/saved')
        expect(await screen.findByText('Saved Shawarma')).toBeInTheDocument()
        expect(screen.getByRole('heading', { name: 'Saved places' })).toBeInTheDocument()
    })

    it('signing out goes home, clears the login and brings back the sign in link', async () => {
        signIn()
        mockApi({ saved: [] })
        renderAt('/saved')
        await screen.findByText('Nothing saved yet')

        await userEvent.click(within(screen.getByRole('navigation')).getByRole('button', { name: 'Sign out' }))

        expect(window.location.pathname).toBe('/')
        expect(localStorage.getItem('token')).toBeNull()
        expect(within(screen.getByRole('navigation')).getByRole('link', { name: 'Sign in' })).toBeInTheDocument()
    })

    it('an expired login on the saved page ends up on sign in with the reason shown', async () => {
        signIn()
        mockApi({ savedGetStatus: 401 })
        renderAt('/saved')
        expect(await screen.findByRole('heading', { name: 'Welcome back' })).toBeInTheDocument()
        expect(screen.getByRole('status')).toHaveTextContent('Your session expired, please sign in again.')
    })

    it('saving from the home page updates the navbar count and the saved page shows it', async () => {
        signIn()
        const api = mockApi({ saved: [] })
        renderAt('/')

        await userEvent.click(screen.getByRole('button', { name: /^Find halal near me/ }))
        await screen.findByText('Near Kebab House')
        await userEvent.click(within(screen.getByText('Near Kebab House').closest('.restaurant-card')).getByRole('button', { name: 'Save restaurant' }))

        const nav = screen.getByRole('navigation')
        await waitFor(() => expect(within(within(nav).getByRole('link', { name: /Saved/ })).getByText('1')).toBeInTheDocument())

        // the toast link takes you to the saved page, where the database now returns the new row:
        api.state.saved = [{ fsq_place_id: 'near-1', name: 'Near Kebab House', address: '1 High Street', distance: '0.5' }]
        await userEvent.click(screen.getByRole('link', { name: 'View saved' }))
        expect(await screen.findByRole('heading', { name: 'Saved places' })).toBeInTheDocument()
        expect(await screen.findByText(/1 High Street/)).toBeInTheDocument()
        expect(window.location.pathname).toBe('/saved')
    })
})

describe('App: signed in users and the auth pages', () => {

    it('the sign in page sends a signed in user home', () => {
        signIn()
        mockApi()
        renderAt('/signin')
        expect(window.location.pathname).toBe('/')
    })

    it('the sign up page sends a signed in user home', () => {
        signIn()
        mockApi()
        renderAt('/signup')
        expect(window.location.pathname).toBe('/')
    })
})

