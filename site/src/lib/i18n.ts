// Languages. English is the default and lives at unprefixed URLs; French, when
// switched on (august.config.json → features.french), lives under /fr with its
// own route words (routes.fr) and its own documents, linked as translations in
// the Studio. Interface text (buttons, labels, screen reader text) is below.
import config from '../../../august.config.json'

export type Lang = 'en' | 'fr'

export const defaultLang: Lang = 'en'
export const frenchOn = Boolean(config.features.french)
export const languages: Lang[] = frenchOn ? ['en', 'fr'] : ['en']

/** "fr" only when French is on; anything else is English. */
export const asLang = (value: unknown): Lang => (value === 'fr' && frenchOn ? 'fr' : 'en')

/** URL prefix: '' for English, '/fr' for French. */
export const prefix = (lang: Lang) => (lang === defaultLang ? '' : `/${lang}`)

/** Route words for case studies and posts in each language (august.config.json → routes). */
const frRoutes = (config.routes as {fr?: {caseStudies?: string; posts?: string}}).fr ?? {}
export const routeWords: Record<Lang, {caseStudies: string; posts: string}> = {
  en: {caseStudies: config.routes.caseStudies, posts: config.routes.posts},
  fr: {caseStudies: frRoutes.caseStudies ?? config.routes.caseStudies, posts: frRoutes.posts ?? config.routes.posts},
}

/** For <html lang>, hreflang and og:locale. */
export const locale: Record<Lang, {html: string; og: string; name: string}> = {
  en: {html: 'en', og: 'en_CA', name: 'English'},
  fr: {html: 'fr', og: 'fr_CA', name: 'Français'},
}

const strings = {
  skipToContent: {en: 'Skip to content', fr: 'Aller au contenu'},
  menu: {en: 'Menu', fr: 'Menu'},
  close: {en: 'Close', fr: 'Fermer'},
  mainNav: {en: 'Main', fr: 'Principal'},
  mainMenu: {en: 'Main menu', fr: 'Menu principal'},
  footerNav: {en: 'Footer', fr: 'Pied de page'},
  home: {en: 'home', fr: 'accueil'},
  overview: {en: 'Overview', fr: 'Aperçu'},
  backToTop: {en: 'Back to top', fr: 'Haut de page'},
  privacyPolicy: {en: 'Privacy policy', fr: 'Politique de confidentialité'},
  cookieChoices: {en: 'Cookie choices', fr: 'Choix des témoins'},
  accept: {en: 'Accept', fr: 'Accepter'},
  decline: {en: 'Decline', fr: 'Refuser'},
  siteBy: {en: 'Site by August', fr: 'Site par August'},
  opensNewTab: {en: '(opens in new tab)', fr: '(s’ouvre dans un nouvel onglet)'},
  closeAnnouncement: {en: 'Close announcement', fr: 'Fermer l’annonce'},
  pageNotFound: {en: 'Page not found', fr: 'Page introuvable'},
  notFoundText: {en: 'The page you’re looking for has moved or doesn’t exist.', fr: 'La page que vous cherchez a été déplacée ou n’existe pas.'},
  backHome: {en: 'Back to home', fr: 'Retour à l’accueil'},
  previousSlide: {en: 'Previous slide', fr: 'Diapositive précédente'},
  nextSlide: {en: 'Next slide', fr: 'Diapositive suivante'},
  of: {en: 'of', fr: 'sur'},
  pauseVideo: {en: 'Pause video', fr: 'Mettre la vidéo en pause'},
  playVideo: {en: 'Play video', fr: 'Lire la vidéo'},
  studio: {en: 'Studio', fr: 'Studio'},
  explore: {en: 'Explore', fr: 'Explorer'},
  contact: {en: 'Contact', fr: 'Contact'},
  follow: {en: 'Follow', fr: 'Suivre'},
  getInTouch: {en: 'Get in touch', fr: 'Écrivez-nous'},
  letsTalk: {en: 'Let’s talk', fr: 'Parlons-en'},
  footerHeading: {en: 'Let’s make something people remember.', fr: 'Créons quelque chose de mémorable.'},
  caseStudies: {en: 'Case studies', fr: 'Projets'},
  posts: {en: 'Posts', fr: 'Articles'},
  services: {en: 'Services', fr: 'Services'},
  team: {en: 'Team', fr: 'Équipe'},
  client: {en: 'Client', fr: 'Client'},
  year: {en: 'Year', fr: 'Année'},
  viewCaseStudy: {en: 'View case study', fr: 'Voir le projet'},
  moreWork: {en: 'More work', fr: 'Autres projets'},
  morePosts: {en: 'More posts', fr: 'Autres articles'},
  readMore: {en: 'Read more', fr: 'Lire la suite'},
  by: {en: 'By', fr: 'Par'},
  name: {en: 'Name', fr: 'Nom'},
  email: {en: 'Email', fr: 'Courriel'},
  company: {en: 'Company', fr: 'Entreprise'},
  message: {en: 'Message', fr: 'Message'},
  required: {en: '(required)', fr: '(obligatoire)'},
  optional: {en: '(optional)', fr: '(facultatif)'},
  leaveEmpty: {en: 'Leave this empty', fr: 'Laissez ce champ vide'},
  sendMessage: {en: 'Send message', fr: 'Envoyer'},
  sending: {en: 'Sending…', fr: 'Envoi…'},
  thanks: {en: 'Thanks, we got your message.', fr: 'Merci, nous avons bien reçu votre message.'},
  pleaseCheck: {en: 'Please check:', fr: 'Veuillez vérifier :'},
  sendFailed: {en: 'Something went wrong. Please try again or email us directly.', fr: 'Un problème est survenu. Réessayez ou écrivez-nous directement.'},
  languageSwitch: {en: 'Version française', fr: 'English version'},
  // Park map (the @qpn/interactive-map package)
  mapHeading: {en: 'Explore the park', fr: 'Explorer le parc'},
  mapLabel: {en: 'Interactive map of Queen’s Park North', fr: 'Carte interactive de Queen’s Park North'},
  mapPlanAlt: {en: 'Concept plan of Queen’s Park North seen from above.', fr: 'Plan concept de Queen’s Park North vu du ciel.'},
  mapPlaces: {en: 'Places on the map', fr: 'Lieux sur la carte'},
  mapViewMore: {en: 'View more', fr: 'En savoir plus'},
  mapAbout: {en: 'about', fr: 'sur'},
  mapPrevious: {en: 'Previous', fr: 'Précédent'},
  mapNext: {en: 'Next', fr: 'Suivant'},
  mapOtherAreas: {en: 'Other areas', fr: 'Autres secteurs'},
  mapPrevImage: {en: 'Previous image', fr: 'Image précédente'},
  mapNextImage: {en: 'Next image', fr: 'Image suivante'},
  mapGallery: {en: 'Images', fr: 'Images'},
  mapTree: {en: 'Tree', fr: 'Arbre'},
  mapPreserved: {en: 'Preserved', fr: 'Conservé'},
  mapRemoved: {en: 'Removed', fr: 'Retiré'},
  mapRelocated: {en: 'Relocated', fr: 'Déplacé'},
  mapNew: {en: 'New', fr: 'Nouveau'},
  mapExisting: {en: 'Existing', fr: 'Existant'},
  mapTreesInZone: {en: '{n} trees in this zone: {list}.', fr: '{n} arbres dans ce secteur : {list}.'},
} as const

export type StringKey = keyof typeof strings

/** Interface text in a language: t('backToTop', lang). */
export const t = (key: StringKey, lang: Lang = defaultLang) => strings[key][lang] ?? strings[key].en
