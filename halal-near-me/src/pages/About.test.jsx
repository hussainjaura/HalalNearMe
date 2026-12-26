import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import About from './About'

describe('About page', () => {

    function setup() {
        return render(<MemoryRouter><About /></MemoryRouter>)
    }

    it('shows the heading and the three feature cards', () => {
        setup()
        expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/halal/i)
        expect(screen.getByRole('heading', { name: 'Near you' })).toBeInTheDocument()
        expect(screen.getByRole('heading', { name: 'Any city' })).toBeInTheDocument()
        expect(screen.getByRole('heading', { name: 'Save favourites' })).toBeInTheDocument()
    })

    it('is honest that the listings are not individually certified', () => {
        setup()
        expect(screen.getByText(/not individually\s+certified/)).toBeInTheDocument()
        // and never claims they are verified:
        expect(document.body.textContent).not.toMatch(/verified halal/i)
    })

    it('the call to action links back to the home page', () => {
        setup()
        const button = screen.getByRole('button', { name: 'Find restaurants near me' })
        expect(button.closest('a')).toHaveAttribute('href', '/')
    })
})
