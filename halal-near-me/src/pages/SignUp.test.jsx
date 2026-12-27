import { describe, it, expect, vi } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import SignUp from './SignUp'
import { renderWithApp } from '../test/helpers'
import { reply } from '../test/mockApi'

function stubRegister(status, body) {
    const fetchMock = vi.fn(async () => reply(status, body))
    vi.stubGlobal('fetch', fetchMock)
    return fetchMock
}

async function fill({ name = 'Aisha Khan', email = 'aisha@example.com', password = 'longenough1', confirm = password } = {}) {
    if (name) await userEvent.type(screen.getByLabelText('Full name'), name)
    if (email) await userEvent.type(screen.getByLabelText('Email'), email)
    if (password) await userEvent.type(screen.getByLabelText('Password'), password)
    if (confirm) await userEvent.type(screen.getByLabelText('Confirm password'), confirm)
    await userEvent.click(screen.getByRole('button', { name: 'Create account' }))
}

describe('SignUp page', () => {

    it('needs every field filled in', async () => {
        const fetchMock = stubRegister(201, {})
        renderWithApp(<SignUp />)
        await fill({ name: '' })
        expect(screen.getByText('please fill in all the fields!')).toBeInTheDocument()
        expect(fetchMock).not.toHaveBeenCalled()
    })

    it('rejects a password shorter than 8 characters before calling the server', async () => {
        const fetchMock = stubRegister(201, {})
        renderWithApp(<SignUp />)
        await fill({ password: 'short7!' })
        expect(screen.getByText('Your password needs to be at least 8 characters.')).toBeInTheDocument()
        expect(fetchMock).not.toHaveBeenCalled()
    })

    it('accepts a password of exactly 8 characters', async () => {
        const fetchMock = stubRegister(201, { token: 't', user: { fullName: 'Aisha Khan' } })
        renderWithApp(<SignUp />)
        await fill({ password: 'exactly8' })
        // the saved list is fetched after the login so only the register call is counted here:
        const registerCalls = fetchMock.mock.calls.filter(([url]) => url.endsWith('/auth/register'))
        expect(registerCalls).toHaveLength(1)
    })

    it('rejects passwords that do not match', async () => {
        const fetchMock = stubRegister(201, {})
        renderWithApp(<SignUp />)
        await fill({ password: 'longenough1', confirm: 'longenough2' })
        expect(screen.getByText('Passwords do not match! Please try again.')).toBeInTheDocument()
        expect(fetchMock).not.toHaveBeenCalled()
    })

    it('sends the name and email trimmed and signs the new user in', async () => {
        const fetchMock = stubRegister(201, { token: 'new-token', user: { fullName: 'Aisha Khan' } })
        renderWithApp(<SignUp />)
        await fill({ name: ' Aisha Khan ', email: ' aisha@example.com ' })
        const [url, options] = fetchMock.mock.calls[0]
        expect(url).toBe('http://api.test/auth/register')
        expect(JSON.parse(options.body)).toEqual({ fullName: 'Aisha Khan', email: 'aisha@example.com', password: 'longenough1' })
        await vi.waitFor(() => expect(localStorage.getItem('token')).toBe('new-token'))
    })

    it('shows the server error when the email is already taken', async () => {
        stubRegister(400, { error: 'Email already registered!' })
        renderWithApp(<SignUp />)
        await fill()
        expect(await screen.findByText('Email already registered!')).toBeInTheDocument()
        expect(localStorage.getItem('token')).toBeNull()
    })
})
