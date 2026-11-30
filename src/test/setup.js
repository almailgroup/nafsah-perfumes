import { vi } from 'vitest'

// Every size on sale and no deals: see vite.config.js `test.setupFiles`.
vi.mock('../data/launch', () => ({ SELLING_FORMATS: null }))
vi.mock('../data/deals', () => ({ DEALS: [], DEALS_ENDS_AT: null, dealsLive: () => true, kuwaitMoment: () => null }))
