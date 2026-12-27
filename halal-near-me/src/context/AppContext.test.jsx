import { describe, it, expect, vi } from 'vitest'
import { screen, waitFor, fireEvent } from '@testing-library/react'
import { useApp } from './AppContext'
import { renderWithApp, signIn } from '../test/helpers'

const API = 'http://api.test'

// probe component that prints what is in the context so the tests can read it:
function Probe() {
    const { isAuthenticated, user, location, saved, login, logout, authFetch } = useApp()
    return (
        <div>
            <p data-testid="auth">{isAuthenticated ? 'signed-in' : 'signed-out'}</p>
            <p data-testid="user">{user?.fullName || 'nobody'}</p>
            <p data-testid="location">{location ? JSON.stringify(location) : 'none'}</p>
            <p data-testid="saved-count">{saved.length}</p>
            <button onClick={() => login({ fullName: 'Aisha Khan' }, 'new-token')}>login</button>
            <button onClick={logout}>logout</button>
            <button onClick={() => authFetch(`${API}/saved`, { method: 'POST', body: '{"a":1}' })}>call</button>
        </div>
    )
}

// builds a fake fetch response, only the parts the app actually uses:
const reply = (status, body = {}) => ({ ok: status >= 200 && status < 300, status, json: async () => body, text: async () => JSON.stringify(body) })

describe('AppContext login and logout', () => {

    it('starts signed out when there is no token', () => {
        vi.stubGlobal('fetch', vi.fn())
        renderWithApp(<Probe />)
        expect(screen.getByTestId('auth')).toHaveTextContent('signed-out')
        expect(screen.getByTestId('user')).toHaveTextContent('nobody')
    })

    it('starts signed in when a token is already stored', () => {
        signIn()
        vi.stubGlobal('fetch', vi.fn(async () => reply(200, { restaurants: [] })))
        renderWithApp(<Probe />)
        expect(screen.getByTestId('auth')).toHaveTextContent('signed-in')
        expect(screen.getByTestId('user')).toHaveTextContent('Test User')
    })

    it('login saves the token and the user, logout clears both', async () => {
        vi.stubGlobal('fetch', vi.fn(async () => reply(200, { restaurants: [] })))
        renderWithApp(<Probe />)

        fireEvent.click(screen.getByText('login'))
        expect(screen.getByTestId('auth')).toHaveTextContent('signed-in')
        expect(localStorage.getItem('token')).toBe('new-token')
        expect(JSON.parse(localStorage.getItem('user')).fullName).toBe('Aisha Khan')

        fireEvent.click(screen.getByText('logout'))
        expect(screen.getByTestId('auth')).toHaveTextContent('signed-out')
        expect(localStorage.getItem('token')).toBeNull()
        expect(localStorage.getItem('user')).toBeNull()
    })

    it('survives a broken user value in storage', () => {
        localStorage.setItem('user', '{not json')
        vi.stubGlobal('fetch', vi.fn())
        renderWithApp(<Probe />)
        expect(screen.getByTestId('user')).toHaveTextContent('nobody')
        expect(localStorage.getItem('user')).toBeNull()
    })
})

describe('AppContext saved list', () => {

    it('loads the saved list from the api when signed in', async () => {
        signIn()
        const fetchMock = vi.fn(async () => reply(200, { restaurants: [{ fsq_place_id: 'a' }, { fsq_place_id: 'b' }] }))
        vi.stubGlobal('fetch', fetchMock)
        renderWithApp(<Probe />)

        await waitFor(() => expect(screen.getByTestId('saved-count')).toHaveTextContent('2'))
        const [url, options] = fetchMock.mock.calls[0]
        expect(url).toBe(`${API}/saved`)
        expect(options.headers.Authorization).toBe('Bearer test-token')
    })

    it('does not call the api at all when signed out', () => {
        const fetchMock = vi.fn()
        vi.stubGlobal('fetch', fetchMock)
        renderWithApp(<Probe />)
        expect(fetchMock).not.toHaveBeenCalled()
    })

    it('keeps the list if the server returns an error', async () => {
        signIn()
        vi.stubGlobal('fetch', vi.fn(async () => reply(500, { error: 'Something went wrong!' })))
        renderWithApp(<Probe />)
        // an error must not wipe or break anything, the user is still signed in:
        await waitFor(() => expect(fetch).toHaveBeenCalled())
        expect(screen.getByTestId('auth')).toHaveTextContent('signed-in')
        expect(screen.getByTestId('saved-count')).toHaveTextContent('0')
    })

    it('logout empties the saved list', async () => {
        signIn()
        vi.stubGlobal('fetch', vi.fn(async () => reply(200, { restaurants: [{ fsq_place_id: 'a' }] })))
        renderWithApp(<Probe />)
        await waitFor(() => expect(screen.getByTestId('saved-count')).toHaveTextContent('1'))

        fireEvent.click(screen.getByText('logout'))
        expect(screen.getByTestId('saved-count')).toHaveTextContent('0')
    })
})

describe('AppContext authFetch', () => {

    it('sends the bearer token, json header and the options it was given', async () => {
        signIn()
        const fetchMock = vi.fn(async () => reply(200, { restaurants: [] }))
        vi.stubGlobal('fetch', fetchMock)
        renderWithApp(<Probe />)
        await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1))

        fireEvent.click(screen.getByText('call'))
        await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2))

        const [url, options] = fetchMock.mock.calls[1]
        expect(url).toBe(`${API}/saved`)
        expect(options.method).toBe('POST')
        expect(options.body).toBe('{"a":1}')
        expect(options.headers['Content-Type']).toBe('application/json')
        expect(options.headers.Authorization).toBe('Bearer test-token')
    })

    it('a 401 signs the user out, clears storage and shows the expired message', async () => {
        signIn()
        // the first call is the saved list load (ok), the click then gets a 401 like an expired token would:
        const fetchMock = vi.fn()
            .mockResolvedValueOnce(reply(200, { restaurants: [] }))
            .mockResolvedValueOnce(reply(401, { error: 'Invalid token!' }))
        vi.stubGlobal('fetch', fetchMock)
        renderWithApp(<Probe />)
        await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1))

        fireEvent.click(screen.getByText('call'))

        await waitFor(() => expect(screen.getByTestId('auth')).toHaveTextContent('signed-out'))
        expect(localStorage.getItem('token')).toBeNull()
        expect(screen.getByRole('status')).toHaveTextContent('Your session expired, please sign in again.')
    })

    it('a 500 does not sign the user out', async () => {
        signIn()
        const fetchMock = vi.fn()
            .mockResolvedValueOnce(reply(200, { restaurants: [] }))
            .mockResolvedValueOnce(reply(500, { error: 'Something went wrong!' }))
        vi.stubGlobal('fetch', fetchMock)
        renderWithApp(<Probe />)
        await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1))

        fireEvent.click(screen.getByText('call'))
        await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2))

        expect(screen.getByTestId('auth')).toHaveTextContent('signed-in')
        expect(localStorage.getItem('token')).toBe('test-token')
        expect(screen.queryByRole('status')).not.toBeInTheDocument()
    })
})

describe('AppContext saved location', () => {

    it('restores the location from sessionStorage', () => {
        sessionStorage.setItem('userLocation', JSON.stringify({ lat: 53.8, lng: -1.55 }))
        vi.stubGlobal('fetch', vi.fn())
        renderWithApp(<Probe />)
        expect(screen.getByTestId('location')).toHaveTextContent('"lat":53.8')
    })

    it('ignores an old location left in localStorage and removes it', () => {
        // this is the bug that skipped the landing page, the old version saved the location in localStorage:
        localStorage.setItem('userLocation', JSON.stringify({ lat: 1, lng: 2 }))
        vi.stubGlobal('fetch', vi.fn())
        renderWithApp(<Probe />)
        expect(screen.getByTestId('location')).toHaveTextContent('none')
        expect(localStorage.getItem('userLocation')).toBeNull()
    })

    it('survives a broken location value', () => {
        sessionStorage.setItem('userLocation', '{oops')
        vi.stubGlobal('fetch', vi.fn())
        renderWithApp(<Probe />)
        expect(screen.getByTestId('location')).toHaveTextContent('none')
        expect(sessionStorage.getItem('userLocation')).toBeNull()
    })
})

describe('AppContext keep me signed in', () => {

    // small probe with a button for each way of logging in:
    function LoginProbe() {
        const { isAuthenticated, login, logout } = useApp()
        return (
            <div>
                <p data-testid="auth">{isAuthenticated ? 'signed-in' : 'signed-out'}</p>
                <button onClick={() => login({ fullName: 'Aisha Khan' }, 'tok-a', true)}>keep</button>
                <button onClick={() => login({ fullName: 'Aisha Khan' }, 'tok-b', false)}>session only</button>
                <button onClick={logout}>logout</button>
            </div>
        )
    }

    it('login with remember on stores in localStorage only', () => {
        vi.stubGlobal('fetch', vi.fn(async () => reply(200, { restaurants: [] })))
        renderWithApp(<LoginProbe />)
        fireEvent.click(screen.getByText('keep'))
        expect(localStorage.getItem('token')).toBe('tok-a')
        expect(sessionStorage.getItem('token')).toBeNull()
    })

    it('login with remember off stores in sessionStorage only', () => {
        vi.stubGlobal('fetch', vi.fn(async () => reply(200, { restaurants: [] })))
        renderWithApp(<LoginProbe />)
        fireEvent.click(screen.getByText('session only'))
        expect(sessionStorage.getItem('token')).toBe('tok-b')
        expect(sessionStorage.getItem('user')).toContain('Aisha Khan')
        expect(localStorage.getItem('token')).toBeNull()
    })

    it('a session only login is still there after a refresh in the same tab', () => {
        sessionStorage.setItem('token', 'tok-b')
        sessionStorage.setItem('user', JSON.stringify({ fullName: 'Aisha Khan' }))
        vi.stubGlobal('fetch', vi.fn(async () => reply(200, { restaurants: [] })))
        renderWithApp(<LoginProbe />)
        expect(screen.getByTestId('auth')).toHaveTextContent('signed-in')
    })

    it('logging in the other way clears the old login from the first store', () => {
        vi.stubGlobal('fetch', vi.fn(async () => reply(200, { restaurants: [] })))
        renderWithApp(<LoginProbe />)
        fireEvent.click(screen.getByText('keep'))
        fireEvent.click(screen.getByText('session only'))
        expect(localStorage.getItem('token')).toBeNull()
        expect(sessionStorage.getItem('token')).toBe('tok-b')
    })

    it('logout clears both stores', () => {
        sessionStorage.setItem('token', 'x')
        localStorage.setItem('token', 'y')
        vi.stubGlobal('fetch', vi.fn(async () => reply(200, { restaurants: [] })))
        renderWithApp(<LoginProbe />)
        fireEvent.click(screen.getByText('logout'))
        expect(localStorage.getItem('token')).toBeNull()
        expect(sessionStorage.getItem('token')).toBeNull()
        expect(screen.getByTestId('auth')).toHaveTextContent('signed-out')
    })
})

