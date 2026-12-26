import { describe, it, expect, vi } from 'vitest'
import { screen, act, fireEvent } from '@testing-library/react'
import { useApp } from '../context/AppContext'
import { renderWithApp } from '../test/helpers'

// tiny component with buttons that fire the toasts, so the tests work like a real user would:
function Buttons() {
    const { showToast } = useApp()
    return (
        <>
            <button onClick={() => showToast('All good', 'success')}>success</button>
            <button onClick={() => showToast('Broke', 'error')}>error</button>
            <button onClick={() => showToast('Done', 'success', { label: 'View saved', to: '/saved' })}>action</button>
        </>
    )
}

describe('Toast', () => {

    it('shows nothing until a toast is fired', () => {
        renderWithApp(<Buttons />)
        expect(screen.queryByRole('status')).not.toBeInTheDocument()
    })

    it('shows the message with the right type class', () => {
        renderWithApp(<Buttons />)
        fireEvent.click(screen.getByText('error'))
        const toast = screen.getByRole('status')
        expect(toast).toHaveTextContent('Broke')
        expect(toast).toHaveClass('toast--error')
    })

    it('hides itself after 4.5 seconds', () => {
        vi.useFakeTimers()
        renderWithApp(<Buttons />)
        fireEvent.click(screen.getByText('success'))
        expect(screen.getByRole('status')).toBeInTheDocument()

        act(() => { vi.advanceTimersByTime(4400) })
        expect(screen.getByRole('status')).toBeInTheDocument()

        act(() => { vi.advanceTimersByTime(200) })
        expect(screen.queryByRole('status')).not.toBeInTheDocument()
    })

    it('stays up longer when it has a link in it', () => {
        vi.useFakeTimers()
        renderWithApp(<Buttons />)
        fireEvent.click(screen.getByText('action'))

        // a normal toast would be gone by now:
        act(() => { vi.advanceTimersByTime(5000) })
        expect(screen.getByRole('status')).toBeInTheDocument()

        act(() => { vi.advanceTimersByTime(1600) })
        expect(screen.queryByRole('status')).not.toBeInTheDocument()
    })

    it('shows an action link that goes to the right page and closes the toast', () => {
        renderWithApp(<Buttons />)
        fireEvent.click(screen.getByText('action'))
        const link = screen.getByRole('link', { name: 'View saved' })
        expect(link).toHaveAttribute('href', '/saved')

        fireEvent.click(link)
        expect(screen.queryByRole('status')).not.toBeInTheDocument()
    })

    it('a new toast replaces the old one', () => {
        renderWithApp(<Buttons />)
        fireEvent.click(screen.getByText('success'))
        fireEvent.click(screen.getByText('error'))
        expect(screen.getAllByRole('status')).toHaveLength(1)
        expect(screen.getByRole('status')).toHaveTextContent('Broke')
    })
})
