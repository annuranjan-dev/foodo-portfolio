// Placeholder filter options — pending client-provided city + cuisine data.
// Values shown in the Figma layout. Filter logic in App.tsx passes rows
// through if their `type`/`cuisine` fields are still undefined, so these
// selections have no effect until per-restaurant fields are populated.

export const TYPE_OPTIONS = [
  'Liverpool',
  'London',
  'Manchester',
  'Chester',
  'Warrington',
  'Chorley',
  'Leeds',
]

export const CUISINE_OPTIONS = [
  'Mediterranean',
  'Turkish',
  'British',
  'Italian',
  'Modern European',
  'American',
  'Spanish',
  'Indian',
]
