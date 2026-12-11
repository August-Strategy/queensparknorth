import {stegaClean} from '@sanity/client/stega'

/**
 * In preview, strings carry invisible click-to-edit markers. Clean any value
 * used for logic, class names, attributes or <head> tags. Never clean text
 * you render, or click-to-edit stops working.
 */
export const clean = <T>(value: T): T => stegaClean(value) as T
