import { describe, it, expect, vi } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import SignIn from './SignIn'
import { renderWithApp } from '../test/helpers'
import { reply } from '../test/mockApi'

// fake fetch for the sign in call only, the body is whatever the test wants the server to send:
function stubSignIn(status, body) {
    const fetchMock = vi.fn(async () => reply(status, body))
    vi.stubGlobal('fetch', fetchMock)
    return fetchMock
}

async function fillAndSubmit(email, password) {
    if (email) await userEvent.type(screen.getByLabelText('Email'), email)
    if (password) await userEvent.type(screen.getByLabelText('Password'), password)
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }))
}

const GOOD = { token: 'abc', user: { fullName: 'Aisha Khan', email: 'aisha@example.com' } }

describe('SignIn page', () => {

    it('asks for both fields and does not call the server', async () => {
        const fetchMock = stubSignIn(200, GOOD)
        renderWithApp(<SignIn />)
        await fillAndSubmit('aisha@example.com', '')
        expect(screen.getByText('Please fill in all the fields!')).toBeInTheDocument()
        expect(fetchMock).not.toHaveBeenCalled()
    })

    it('rejects an email with no @', async () => {
        const fetchMock = stubSignIn(200, GOOD)
        renderWithApp(<SignIn />)
        await fillAndSubmit('aisha.example.com', 'secret123')
        expect(screen.getByText('Please enter a valid email address!')).toBeInTheDocument()
        expect(fetchMock).not.toHaveBeenCalled()
    })

    it('sends the email with the spaces trimmed off', async () => {
        const fetchMock = stubSignIn(200, GOOD)
        renderWithApp(<SignIn />)
        await fillAndSubmit('  aisha@example.com  ', 'secret123')
        const [url, options] = fetchMock.mock.calls[0]
        expect(url).toBe('http://api.test/auth/signin')
        expect(JSON.parse(options.body)).toEqual({ email: 'aisha@example.com', password: 'secret123' })
    })

    it('keep me signed in is ticked by default and the login goes in localStorage', async () => {
        stubSignIn(200, GOOD)
        renderWithApp(<SignIn />)
        expect(screen.getByRole('checkbox', { name: 'Keep me signed in' })).toBeChecked()
        await fillAndSubmit('aisha@example.com', 'secret123')
        await vi.waitFor(() => expect(localStorage.getItem('token')).toBe('abc'))
        expect(sessionStorage.getItem('token')).toBeNull()
    })

    it('with the tickbox off the login only goes in sessionStorage', async () => {
        stubSignIn(200, GOOD)
        renderWithApp(<SignIn />)
        await userEvent.click(screen.getByRole('checkbox', { name: 'Keep me signed in' }))
        await fillAndSubmit('aisha@example.com', 'secret123')
        await vi.waitFor(() => expect(sessionStorage.getItem('token')).toBe('abc'))
        expect(localStorage.getItem('token')).toBeNull()
        expect(localStorage.getItem('user')).toBeNull()
    })

    it('shows the error the server sends for a wrong password', async () => {
        stubSignIn(400, { error: 'Invalid email or password' })
        renderWithApp(<SignIn />)
        await fillAndSubmit('aisha@example.com', 'wrongpass')
        expect(await screen.findByText('Invalid email or password')).toBeInTheDocument()
        // button comes back so they can try again:
        expect(screen.getByRole('button', { name: 'Sign in' })).toBeEnabled()
    })

    it('shows a message when the server cannot be reached', async () => {
        vi.stubGlobal('fetch', vi.fn(async () => { throw new TypeError('Failed to fetch') }))
        renderWithApp(<SignIn />)
        await fillAndSubmit('aisha@example.com', 'secret123')
        expect(await screen.findByText('Something went wrong, please try again.')).toBeInTheDocument()
    })
})
