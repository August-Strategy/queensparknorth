// Section variants for the demo. Each entry is one section that comes in more than one look;
// the first option is the default. Adding a variant later is one entry here plus the markup:
// render each look inside an element with data-<key>-variant="<value>" and hide the ones not in
// use with CSS keyed on html[data-<key>] (see Modules.astro and Closing.astro).
//
// A visitor picks a look with ?<key>=<value> in the URL or from the developer menu (DevMenu.astro);
// the pick sticks for the visit (sessionStorage 'qpn-<key>') and is set on <html> before paint
// by Base.astro, so the page never shows the wrong look first.
export type Variant = {key: string; label: string; options: {value: string; label: string}[]}

export const VARIANTS: Variant[] = [
  {
    key: 'species',
    label: 'Species',
    options: [
      {value: 'cards', label: 'Cards'},
      {value: 'growing', label: 'Growing trees'},
    ],
  },
  {
    key: 'timeline',
    label: 'Timeline',
    options: [
      {value: 'rail', label: 'Rail'},
      {value: 'museum', label: 'Museum'},
    ],
  },
  {
    // Not a section: which sound plays on hover while park sounds are on (components/sound.ts)
    key: 'hover',
    label: 'Hover sound',
    options: [
      {value: 'grass', label: 'Grass flick'},
      {value: 'grit', label: 'Grit drop'},
    ],
  },
]
