import { describe, it, expect } from 'vitest'
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Saved from './Saved'
import { renderWithApp, signIn } from '../test/helpers'
import { mockApi } from '../test/mockApi'

// rows shaped like the database returns them, distance comes back as a string:
const SAVED_A = { fsq_place_id: 's1', name: 'Saved Shawarma', address: '2 Market Road', locality: 'Bradford', postcode: 'BD1 2BB', phone: '01274 111222', distance: '0.80' }
const SAVED_B = { fsq_place_id: 's2', name: 'Saved Biryani House', address: '9 Canal Street', locality: 'Leeds', postcode: 'LS2 9ZZ', phone: null, distance: '2.40' }

describe('Saved page', () => {

    it('shows the saved restaurants with their details and a count', async () => {
        signIn()
        mockApi({ saved: [SAVED_A, SAVED_B] })
        renderWithApp(<Saved />)

        expect(await screen.findByText('Saved Shawarma')).toBeInTheDocument()
        expect(screen.getByText('Saved Biryani House')).toBeInTheDocument()
        expect(screen.getByText('2 saved')).toBeInTheDocument()
        expect(screen.getByText(/2 Market Road, Bradford BD1 2BB/)).toBeInTheDocument()
        expect(screen.getByText('01274 111222')).toBeInTheDocument()
        expect(screen.getByText(/0.80 mi away/)).toBeInTheDocument()
    })

    it('only shows a phone number for places that have one', async () => {
        signIn()
        mockApi({ saved: [SAVED_B] })
        renderWithApp(<Saved />)
        const card = (await screen.findByText('Saved Biryani House')).closest('.saved-card')
        expect(card.querySelectorAll('.saved-card__meta-item')).toHaveLength(1)
    })

    it('each card has a google maps directions link', async () => {
        signIn()
        mockApi({ saved: [SAVED_A] })
        renderWithApp(<Saved />)
        const card = (await screen.findByText('Saved Shawarma')).closest('.saved-card')
        const link = within(card).getByRole('link', { name: /Directions/ })
        expect(decodeURIComponent(link.getAttribute('href'))).toContain('Saved Shawarma, 2 Market Road, Bradford')
        expect(link).toHaveAttribute('target', '_blank')
    })

    it('shows the empty state with a way back to the search', async () => {
        signIn()
        mockApi({ saved: [] })
        renderWithApp(<Saved />)
        expect(await screen.findByText('Nothing saved yet')).toBeInTheDocument()
        expect(screen.getByRole('button', { name: 'Find halal restaurants' }).closest('a')).toHaveAttribute('href', '/')
    })

    it('sends the signed in users token when loading', async () => {
        signIn()
        const api = mockApi({ saved: [SAVED_A] })
        renderWithApp(<Saved />)
        await screen.findByText('Saved Shawarma')
        for (const call of api.callsTo('GET', '/saved')) {
            expect(call.headers.Authorization).toBe('Bearer test-token')
        }
    })
})

describe('Saved page: removing', () => {

    it('removes a restaurant after the server confirms and shows a toast', async () => {
        signIn()
        const api = mockApi({ saved: [SAVED_A, SAVED_B] })
        renderWithApp(<Saved />)

        const card = (await screen.findByText('Saved Shawarma')).closest('.saved-card')
        await userEvent.click(within(card).getByRole('button', { name: 'Remove' }))

        await waitFor(() => expect(screen.queryByText('Saved Shawarma')).not.toBeInTheDocument())
        expect(screen.getByText('Saved Biryani House')).toBeInTheDocument()
        expect(screen.getByText('1 saved')).toBeInTheDocument()
        expect(screen.getByRole('status')).toHaveTextContent('Removed from saved.')
        expect(api.callsTo('DELETE', '/saved/s1')).toHaveLength(1)
    })

    it('removing the last one shows the empty state', async () => {
        signIn()
        mockApi({ saved: [SAVED_A] })
        renderWithApp(<Saved />)
        await userEvent.click(await screen.findByRole('button', { name: 'Remove' }))
        expect(await screen.findByText('Nothing saved yet')).toBeInTheDocument()
    })

    it('keeps the restaurant on screen and explains when the server refuses', async () => {
        signIn()
        mockApi({ saved: [SAVED_A], deleteStatus: 500 })
        renderWithApp(<Saved />)
        await userEvent.click(await screen.findByRole('button', { name: 'Remove' }))

        expect(await screen.findByRole('status')).toHaveTextContent("Couldn't remove it (error 500)")
        expect(screen.getByText('Saved Shawarma')).toBeInTheDocument()
        expect(screen.getByRole('button', { name: 'Remove' })).toBeEnabled()
    })

    it('keeps the restaurant on screen when the network is down', async () => {
        signIn()
        const api = mockApi({ saved: [SAVED_A] })
        renderWithApp(<Saved />)
        const button = await screen.findByRole('button', { name: 'Remove' })

        // the list has loaded, now the connection drops before the user presses remove:
        api.state.networkDown = true
        await userEvent.click(button)

        expect(await screen.findByRole('status')).toHaveTextContent("Couldn't reach the server")
        expect(screen.getByText('Saved Shawarma')).toBeInTheDocument()
    })
})

describe('Saved page: loading problems', () => {

    it('shows an error with a try again button instead of a fake empty list', async () => {
        signIn()
        const api = mockApi({ saved: [SAVED_A], savedGetStatus: 500 })
        renderWithApp(<Saved />)

        expect(await screen.findByText('Something went wrong')).toBeInTheDocument()
        // importantly it must not claim nothing is saved:
        expect(screen.queryByText('Nothing saved yet')).not.toBeInTheDocument()

        // server comes back, user presses try again:
        api.state.savedGetStatus = 200
        await userEvent.click(screen.getByRole('button', { name: 'Try again' }))
        expect(await screen.findByText('Saved Shawarma')).toBeInTheDocument()
    })

    it('an expired token signs the user out and says why', async () => {
        signIn()
        mockApi({ savedGetStatus: 401 })
        renderWithApp(<Saved />)
        expect(await screen.findByRole('status')).toHaveTextContent('Your session expired, please sign in again.')
        expect(localStorage.getItem('token')).toBeNull()
    })
})
