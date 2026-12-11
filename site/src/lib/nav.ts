// Turns Site settings into one simple shape every menu variant renders from.
import {clean} from './clean'
import {resolveLink, type LinkValue} from './links'

export type MenuStyle = 'curtain' | 'previewIndex' | 'accordion' | 'island'

export type NavLink = {key: string; label: string; href: string; newTab: boolean; image?: any}
export type NavItem = NavLink & {children: NavLink[]}

const STYLES: MenuStyle[] = ['curtain', 'previewIndex', 'accordion', 'island']

/** Which variants show the links in the header on desktop when "Automatic" is chosen. */
const LINKS_ON_DESKTOP: Record<MenuStyle, boolean> = {
  curtain: true,
  accordion: true,
  previewIndex: false,
  island: false,
}

function toLink(link: (LinkValue & {image?: any}) | null | undefined, fallbackKey: string): NavLink | null {
  if (!link?.label) return null
  const {href, newTab} = resolveLink(link)
  return {key: link._key ?? fallbackKey, label: link.label, href, newTab: Boolean(newTab), image: link.image}
}

export function buildNav(settings: any, override?: string | null) {
  const requested = clean(override) || clean(settings?.menuStyle)
  const style: MenuStyle = STYLES.includes(requested as MenuStyle) ? (requested as MenuStyle) : 'curtain'
  const linksSetting = clean(settings?.headerLinks) || 'auto'
  const showLinks = linksSetting === 'show' || (linksSetting === 'auto' && LINKS_ON_DESKTOP[style])

  const items: NavItem[] = (settings?.navigation ?? [])
    .map((entry: any, i: number): NavItem | null => {
      if (clean(entry?._type) === 'navGroup') {
        const children = (entry.children ?? [])
          .map((child: any, j: number) => toLink(child, `${i}-${j}`))
          .filter(Boolean) as NavLink[]
        const main = toLink(entry.link?.label ? entry.link : {...entry.link, label: entry.label}, `${i}`) ?? children[0]
        if (!main) return null
        return {...main, key: entry._key ?? `${i}`, label: entry.label, image: main.image ?? children[0]?.image, children}
      }
      const link = toLink(entry, `${i}`)
      return link ? {...link, children: []} : null
    })
    .filter(Boolean)

  const secondary = ((settings?.footerLinks ?? []) as any[])
    .map((link, i) => toLink(link, `s${i}`))
    .filter(Boolean) as NavLink[]

  return {
    style,
    showLinks,
    items,
    secondary,
    cta: settings?.headerCta?.label ? settings.headerCta : null,
    // Values that end up in hrefs or attributes are cleaned of preview markers
    email: clean(settings?.email as string | undefined) || undefined,
    phone: clean(settings?.phone as string | undefined) || undefined,
    socials: ((settings?.socialLinks ?? []) as {_key: string; label: string; url: string}[]).map((s) => ({...s, url: clean(s.url) ?? ''})),
    siteTitle: clean(settings?.siteTitle as string | undefined) || '',
  }
}

export type Nav = ReturnType<typeof buildNav>
