import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import LocationPrompt from './LocationPrompt'

// small helper so every test starts from a fresh render with spy functions:
function setup() {
    const props = { onStart: vi.fn(), onOpenCity: vi.fn(), onCitySelect: vi.fn() }
    render(<LocationPrompt {...props} />)
    return props
}

const CUISINES = ['Pakistani', 'Indian', 'Turkish', 'Lebanese', 'Shawarma', 'Arabic', 'Burgers', 'Desserts']

// the name shown on the tile and the text that gets sent to the geocoder:
const CITIES = [
    ['London', 'London UK'],
    ['Birmingham', 'Birmingham UK'],
    ['Manchester', 'Manchester UK'],
    ['Bradford', 'Bradford UK'],
    ['New York', 'New York'],
    ['Toronto', 'Toronto'],
    ['Chicago', 'Chicago'],
    ['Dubai', 'Dubai'],
]

describe('LocationPrompt landing page', () => {

    it('shows the headline and the start card', () => {
        setup()
        expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Find halal food near you.')
        expect(screen.getByRole('button', { name: /^Find halal near me/ })).toBeInTheDocument()
        expect(screen.getByText(/Or search a different city/)).toBeInTheDocument()
    })

    it('starts the location search when the main card is clicked', async () => {
        const { onStart } = setup()
        await userEvent.click(screen.getByRole('button', { name: /^Find halal near me/ }))
        expect(onStart).toHaveBeenCalledTimes(1)
    })

    it('opens the city modal from the "search a different city" link', async () => {
        const { onOpenCity, onStart } = setup()
        await userEvent.click(screen.getByRole('button', { name: /Or search a different city/ }))
        expect(onOpenCity).toHaveBeenCalledTimes(1)
        // and it must not start the gps search by accident:
        expect(onStart).not.toHaveBeenCalled()
    })

    it('renders all 8 cuisine tiles', () => {
        setup()
        for (const name of CUISINES) {
            expect(screen.getByRole('button', { name: `${name} food, find halal near me` })).toBeInTheDocument()
        }
    })

    it.each(CUISINES)('the %s tile starts the location search', async (name) => {
        const { onStart } = setup()
        await userEvent.click(screen.getByRole('button', { name: `${name} food, find halal near me` }))
        expect(onStart).toHaveBeenCalledTimes(1)
    })

    it.each(CITIES)('the %s tile searches "%s"', async (name, search) => {
        const { onCitySelect, onStart } = setup()
        await userEvent.click(screen.getByRole('button', { name: `search halal restaurants in ${name}` }))
        expect(onCitySelect).toHaveBeenCalledWith(search)
        expect(onStart).not.toHaveBeenCalled()
    })

    it('shows the three how it works steps', () => {
        setup()
        expect(screen.getByText(/1\. Share your location/)).toBeInTheDocument()
        expect(screen.getByText(/2\. Browse nearby spots/)).toBeInTheDocument()
        expect(screen.getByText(/3\. Save your favourites/)).toBeInTheDocument()
    })

    it('every photo has alt text and points at the local images folder', () => {
        setup()
        const images = screen.getAllByRole('img')
        // 8 cuisines plus 8 cities:
        expect(images).toHaveLength(16)
        for (const img of images) {
            expect(img.getAttribute('alt')).toBeTruthy()
            expect(img.getAttribute('src')).toMatch(/^\/images\/(cuisines|cities)\/[a-z]+\.jpg$/)
        }
    })

    it('has no emojis in the visible text', () => {
        const { container } = render(<LocationPrompt onStart={() => {}} onOpenCity={() => {}} onCitySelect={() => {}} />)
        // the user doesnt want emojis anywhere in the ui:
        expect(container.textContent).not.toMatch(/\p{Extended_Pictographic}/u)
    })
})
