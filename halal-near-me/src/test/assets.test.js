import { describe, it, expect } from 'vitest'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { cwd } from 'node:process'

// vitest runs from the project folder so this is where public/ and src/ live:
const root = cwd()

// walks a folder and gives back every file path inside it:
function walk(dir) {
    return readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
        const full = join(dir, entry.name)
        return entry.isDirectory() ? walk(full) : [full]
    })
}

describe('public assets', () => {

    it('has all 8 cuisine photos and 8 city photos, and none are empty', () => {
        const files = [
            ...['pakistani', 'indian', 'turkish', 'lebanese', 'shawarma', 'arabic', 'burgers', 'desserts'].map(n => `images/cuisines/${n}.jpg`),
            ...['london', 'birmingham', 'manchester', 'bradford', 'newyork', 'toronto', 'chicago', 'dubai'].map(n => `images/cities/${n}.jpg`),
        ]
        for (const file of files) {
            const path = join(root, 'public', file)
            expect(existsSync(path), `${file} is missing`).toBe(true)
            // a real photo is far bigger than this, so a tiny file means a failed download:
            expect(statSync(path).size, `${file} looks too small`).toBeGreaterThan(20000)
        }
    })

    it('has the logo and favicon files that index.html links to', () => {
        const html = readFileSync(join(root, 'index.html'), 'utf8')
        const linked = [...html.matchAll(/href="(\/[^"]+)"/g)].map(m => m[1])
        expect(linked.length).toBeGreaterThan(0)
        for (const href of linked) {
            expect(existsSync(join(root, 'public', href)), `${href} is linked in index.html but missing`).toBe(true)
        }
    })

    it('every public file used in the source actually exists', () => {
        // finds strings like "/logo.png" or "/images/cities/london.jpg" in the code and styles:
        const pattern = /["'(](\/(?:images\/[\w/.-]+|[\w-]+\.(?:png|jpg|svg|ico)))["')]/g
        const missing = []
        for (const file of walk(join(root, 'src')).filter(f => /\.(jsx?|css)$/.test(f) && !f.includes('.test.'))) {
            const text = readFileSync(file, 'utf8')
            for (const match of text.matchAll(pattern)) {
                if (!existsSync(join(root, 'public', match[1]))) missing.push(`${file.replace(root, '')} -> ${match[1]}`)
            }
        }
        // this is what would have caught the deleted moon.png still being used:
        expect(missing).toEqual([])
    })
})
