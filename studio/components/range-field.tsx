// A number field edited with a slider instead of typing. Used for motion
// settings, where "a bit more / a bit less" matters more than exact numbers.
import {Box, Flex, Text} from '@sanity/ui'
import {defineField, set, type ConditionalProperty, type NumberInputProps} from 'sanity'

type RangeOptions = {
  name: string
  title?: string
  description?: string
  min?: number
  max?: number
  step?: number
  initialValue: number
  /** Words for the two ends of the slider, e.g. ['Subtle', 'Strong']. */
  ends?: [string, string]
  fieldset?: string
  group?: string
  /** Shown after the number, e.g. 'px'. */
  unit?: string
  hidden?: ConditionalProperty
}

// The Studio resets native form styles, which hides the slider's track. These
// styles draw a visible track, a filled part up to the handle, and a handle
// that works in light and dark mode (Sanity UI colour variables, with fallbacks).
const css = `
.august-range {
  --track: var(--card-border-color, #d3d6de);
  --fill: var(--card-focus-ring-color, #556bfc);
  --thumb-border: var(--card-bg-color, #fff);
  -webkit-appearance: none;
  appearance: none;
  display: block;
  width: 100%;
  height: 24px;
  margin: 0;
  background: transparent;
  cursor: pointer;
}
.august-range:disabled { cursor: default; opacity: 0.5; }
.august-range:focus { outline: none; }
.august-range::-webkit-slider-runnable-track {
  height: 6px;
  border-radius: 999px;
  background: linear-gradient(to right, var(--fill) 0 var(--percent), var(--track) var(--percent) 100%);
}
.august-range::-moz-range-track {
  height: 6px;
  border-radius: 999px;
  background: var(--track);
}
.august-range::-moz-range-progress {
  height: 6px;
  border-radius: 999px;
  background: var(--fill);
}
.august-range::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 18px;
  height: 18px;
  margin-top: -6px;
  border-radius: 50%;
  background: var(--fill);
  border: 3px solid var(--thumb-border);
  box-shadow: 0 0 0 1px var(--fill), 0 1px 3px rgb(0 0 0 / 0.25);
  transition: transform 120ms ease;
}
.august-range::-moz-range-thumb {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: var(--fill);
  border: 3px solid var(--thumb-border);
  box-shadow: 0 0 0 1px var(--fill), 0 1px 3px rgb(0 0 0 / 0.25);
}
.august-range:hover::-webkit-slider-thumb,
.august-range:active::-webkit-slider-thumb { transform: scale(1.15); }
.august-range:focus-visible::-webkit-slider-thumb { box-shadow: 0 0 0 1px var(--fill), 0 0 0 5px color-mix(in srgb, var(--fill) 30%, transparent); }
.august-range:focus-visible::-moz-range-thumb { box-shadow: 0 0 0 1px var(--fill), 0 0 0 5px color-mix(in srgb, var(--fill) 30%, transparent); }
`

type Range = Required<Pick<RangeOptions, 'min' | 'max' | 'step' | 'initialValue'>> & {ends?: [string, string]; unit?: string}

function RangeInput(props: NumberInputProps & {range: Range}) {
  const {value, onChange, elementProps, range, readOnly} = props
  const current = typeof value === 'number' ? value : range.initialValue
  const percent = ((current - range.min) / (range.max - range.min)) * 100
  return (
    <Box>
      <style>{css}</style>
      <Flex align="center" gap={3}>
        <Box flex={1}>
          <input
            {...elementProps}
            className="august-range"
            type="range"
            min={range.min}
            max={range.max}
            step={range.step}
            value={current}
            disabled={readOnly}
            onChange={(event) => onChange(set(Number(event.currentTarget.value)))}
            style={{'--percent': `${percent}%`} as React.CSSProperties}
          />
        </Box>
        <Box style={{minWidth: range.unit ? 56 : 32, textAlign: 'right'}}>
          <Text size={1} weight="medium">
            {current}
            {range.unit}
          </Text>
        </Box>
      </Flex>
      {range.ends && (
        <Flex justify="space-between" paddingTop={2} style={{paddingRight: range.unit ? 68 : 44}}>
          <Text size={0} muted>
            {range.ends[0]}
          </Text>
          <Text size={0} muted>
            {range.ends[1]}
          </Text>
        </Flex>
      )}
    </Box>
  )
}

export function rangeField({min = 0, max = 100, step = 1, initialValue, ends, unit, ...field}: RangeOptions) {
  const range = {min, max, step, initialValue, ends, unit}
  return defineField({
    ...field,
    type: 'number',
    initialValue,
    validation: (rule) => rule.min(min).max(max),
    components: {input: (props: NumberInputProps) => <RangeInput {...props} range={range} />},
  })
}
