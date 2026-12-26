import '@testing-library/jest-dom/vitest'
import { afterEach, beforeEach, vi } from 'vitest'
import { cleanup } from '@testing-library/react'

// every test starts with empty storage so a login in one test cant leak into the next one:
beforeEach(() => {
    localStorage.clear()
    sessionStorage.clear()
})

// and everything is cleaned up afterwards, rendered components, fake fetch and timers:
afterEach(() => {
    cleanup()
    vi.useRealTimers()
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
})
