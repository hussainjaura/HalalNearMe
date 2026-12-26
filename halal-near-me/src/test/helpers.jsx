import { render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { AppProvider } from '../context/AppContext'
import Toast from '../components/Toast'

// renders a component the same way main.jsx and App.jsx do, with the context, a router and the toast:
export function renderWithApp(ui, { route = '/' } = {}) {
    return render(
        <AppProvider>
            <MemoryRouter initialEntries={[route]}>
                {ui}
                <Toast />
            </MemoryRouter>
        </AppProvider>
    )
}

// puts a fake logged in user into storage before the app renders:
export function signIn() {
    localStorage.setItem('token', 'test-token')
    localStorage.setItem('user', JSON.stringify({ fullName: 'Test User', email: 'test@example.com' }))
}
