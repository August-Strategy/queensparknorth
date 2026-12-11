// Turns Site settings into one simple shape every footer variant renders from.
import {clean} from './clean'
import {resolveLink} from './links'
import {t, type Lang} from './i18n'
import {hrefFor} from './project'

export type FooterStyle = 'wordmark' | 'reveal' | 'bigCta' | 'minimal'

const STYLES: FooterStyle[] = ['wordmark', 'reveal', 'bigCta', 'minimal']

export function buildFooter(settings: any, override?: string | null, lang: Lang = 'en') {
  const requested = clean(override) || clean(settings?.footerStyle)
  const style: FooterStyle = STYLES.includes(requested as FooterStyle) ? (requested as FooterStyle) : 'wordmark'

  // Footer links fall back to the top level of the main menu
  const source: any[] = settings?.footerLinks?.length ? settings.footerLinks : (settings?.navigation ?? [])
  const links = source
    .map((entry, i) => {
      const link = clean(entry?._type) === 'navGroup' ? {...entry.link, label: entry.label} : entry
      if (!link?.label) return null
      const {href, newTab} = resolveLink(link)
      return {key: entry._key ?? `${i}`, label: link.label as string, href, newTab: Boolean(newTab)}
    })
    .filter(Boolean) as {key: string; label: string; href: string; newTab: boolean}[]

  // Values that end up in hrefs or attributes are cleaned of preview markers
  const email = clean(settings?.email as string | undefined) || undefined
  // The big call to action (Big CTA style): Site settings → Footer → Footer button,
  // else the email address, else the contact page.
  const ctaLink = settings?.footerCta?.label ? resolveLink(settings.footerCta) : null
  const cta = {
    label: (settings?.footerCta?.label as string) || t('letsTalk', lang),
    href: ctaLink?.href ?? (email ? `mailto:${email}` : '/contact'),
    newTab: Boolean(ctaLink?.newTab),
  }

  return {
    style,
    heading: (settings?.footerHeading as string) || t('footerHeading', lang),
    text: (settings?.footerText as string) || '',
    links,
    cta,
    email,
    phone: clean(settings?.phone as string | undefined) || undefined,
    address: (settings?.address as string | undefined) || undefined,
    socials: ((settings?.socialLinks ?? []) as {_key: string; label: string; url: string}[]).map((s) => ({...s, url: clean(s.url) ?? ''})),
    siteTitle: clean(settings?.siteTitle as string | undefined) || '',
    year: new Date().getFullYear(),
    // Site settings → Privacy: the policy link and, when the cookie notice is
    // on, a way to change the answer (both shown in the bottom bar)
    privacyHref: settings?.privacyPage?.slug ? hrefFor({...settings.privacyPage, slug: clean(settings.privacyPage.slug)}) : null,
    cookieChoices: Boolean(clean(settings?.cookieNotice?.show) && settings?.cookieNotice?.text),
  }
}

export type Footer = ReturnType<typeof buildFooter>
