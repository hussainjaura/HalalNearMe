import { vi } from 'vitest'

// builds a fake fetch response with only the parts the app uses:
export const reply = (status, body = {}) => ({
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
    text: async () => JSON.stringify(body),
})

// a restaurant shaped like the ones the backend sends back, distance is in metres:
export function makeRestaurant(overrides = {}) {
    return {
        fsq_place_id: 'near-1',
        name: 'Near Kebab House',
        distance: 800,
        tel: '0113 000 1111',
        location: { address: '1 High Street', locality: 'Leeds', postcode: 'LS1 1AA' },
        ...overrides,
    }
}

// two restaurants, one about half a mile away and one about 3.7 miles away:
export const NEAR = makeRestaurant()
export const FAR = makeRestaurant({ fsq_place_id: 'far-2', name: 'Far Curry Palace', distance: 6000 })

// fake geolocation, pass coords to succeed or 'denied' to fail:
export function setGeolocation(result = { latitude: 53.8, longitude: -1.55 }) {
    const getCurrentPosition = vi.fn((ok, fail) => {
        if (result === 'denied') fail({ code: 1 })
        else ok({ coords: result })
    })
    Object.defineProperty(navigator, 'geolocation', { value: { getCurrentPosition }, configurable: true })
    return getCurrentPosition
}

// fake backend and fake nominatim in one place, the state object can be changed inside a test
// to make the server fail or answer differently halfway through:
export function mockApi(initial = {}) {
    const state = {
        restaurants: [NEAR, FAR],
        saved: [],
        searchStatus: 200,
        savedGetStatus: 200,
        postStatus: 201,
        postBody: null,
        deleteStatus: 200,
        deleteBody: null,
        networkDown: false,
        cityResults: [{ lat: '51.5', lon: '-0.12' }],
        postDelay: 0,
        ...initial,
    }

    const calls = []

    const fetchMock = vi.fn(async (url, options = {}) => {
        const method = options.method || 'GET'
        const body = options.body ? JSON.parse(options.body) : undefined
        calls.push({ url, method, body, headers: options.headers })

        if (state.networkDown) throw new TypeError('Failed to fetch')

        if (url.includes('nominatim')) return reply(200, state.cityResults)
        if (url.includes('/api/restaurants')) {
            return state.searchStatus === 200 ? reply(200, { results: state.restaurants }) : reply(state.searchStatus, { error: 'down' })
        }
        if (url.includes('/saved')) {
            if (method === 'GET') {
                return state.savedGetStatus === 200 ? reply(200, { restaurants: state.saved }) : reply(state.savedGetStatus, { error: 'Something went wrong!' })
            }
            if (method === 'POST') {
                if (state.postDelay) await new Promise(resolve => setTimeout(resolve, state.postDelay))
                return reply(state.postStatus, state.postBody || { restaurant: body })
            }
            if (method === 'DELETE') return reply(state.deleteStatus, state.deleteBody || { message: 'Restaurant removed!' })
        }
        return reply(404, { error: 'not mocked' })
    })

    vi.stubGlobal('fetch', fetchMock)

    // handy filters so the tests read nicely:
    const callsTo = (method, part) => calls.filter(c => c.method === method && c.url.includes(part))

    return { state, calls, fetchMock, callsTo }
}
