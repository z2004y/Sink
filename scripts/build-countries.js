import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

/**
 * Rounds the committed country outlines in public/countries.geojson.
 *
 * The realtime globe only rasterizes country shapes into a lookup texture of
 * roughly 0.1 degrees per pixel, so sub-kilometre coordinate detail is wasted
 * download weight. Two decimal places (about 1 km) keeps the outlines visually
 * identical while cutting the payload to about 40% of the original.
 *
 * The properties (ISO_A2, NAME) are left untouched. The script is idempotent.
 */

const PRECISION = 2
const path = join(import.meta.dirname, '../public/countries.geojson')

function roundCoordinates(coordinates, digits) {
  if (typeof coordinates[0] === 'number')
    return coordinates.map(value => Number(value.toFixed(digits)))
  return coordinates.map(part => roundCoordinates(part, digits))
}

const before = readFileSync(path, 'utf8')
const geo = JSON.parse(before)

for (const feature of geo.features) {
  if (!feature.geometry)
    continue
  feature.geometry.coordinates = roundCoordinates(feature.geometry.coordinates, PRECISION)
}

const after = JSON.stringify(geo)
writeFileSync(path, after, 'utf8')

console.log(`countries.geojson: ${(before.length / 1024).toFixed(0)} KB -> ${(after.length / 1024).toFixed(0)} KB (${PRECISION} decimal places)`)
