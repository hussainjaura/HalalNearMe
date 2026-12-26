import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import CitySearchModal from './CitySearchModal'

function setup(isOpen = true) {
    const props = { isOpen, onClose: vi.fn(), onCitySelect: vi.fn() }
    render(<CitySearchModal {...props} />)
    return props
}

describe('CitySearchModal', () => {

    it('renders nothing when closed', () => {
        setup(false)
        expect(screen.queryByText('Search a city')).not.toBeInTheDocument()
    })

    it('shows the 8 popular cities when open', () => {
        setup()
        for (const city of ['London', 'Birmingham', 'Manchester', 'Leeds', 'Glasgow', 'Liverpool', 'Bristol', 'Sheffield']) {
            expect(screen.getByRole('button', { name: city })).toBeInTheDocument()
        }
    })

    it('picking a popular city searches it and closes the modal', async () => {
        const { onCitySelect, onClose } = setup()
        await userEvent.click(screen.getByRole('button', { name: 'Leeds' }))
        expect(onCitySelect).toHaveBeenCalledWith('Leeds')
        expect(onClose).toHaveBeenCalledTimes(1)
    })

    it('searching a typed city with the button', async () => {
        const { onCitySelect, onClose } = setup()
        await userEvent.type(screen.getByPlaceholderText('Type a city...'), 'Cardiff')
        await userEvent.click(screen.getByRole('button', { name: 'Search' }))
        expect(onCitySelect).toHaveBeenCalledWith('Cardiff')
        expect(onClose).toHaveBeenCalled()
    })

    it('pressing enter in the box also searches', async () => {
        const { onCitySelect } = setup()
        await userEvent.type(screen.getByPlaceholderText('Type a city...'), 'Luton{Enter}')
        expect(onCitySelect).toHaveBeenCalledWith('Luton')
    })

    it('"use my current location" sends the special current value', async () => {
        const { onCitySelect, onClose } = setup()
        await userEvent.click(screen.getByText('Use my current location'))
        expect(onCitySelect).toHaveBeenCalledWith('current')
        expect(onClose).toHaveBeenCalled()
    })

    it('the close button closes it without searching', async () => {
        const { onCitySelect, onClose } = setup()
        await userEvent.click(screen.getByRole('button', { name: 'Close' }))
        expect(onClose).toHaveBeenCalledTimes(1)
        expect(onCitySelect).not.toHaveBeenCalled()
    })
})
