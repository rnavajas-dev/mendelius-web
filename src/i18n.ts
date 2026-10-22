// Languages, interface texts and menus. Page contents live in src/content/.

export const languages = {
  es: { name: 'Español', htmlLang: 'es-ES', flag: '/flags/es.svg' },
  en: { name: 'English', htmlLang: 'en-GB', flag: '/flags/gb.svg' },
  fr: { name: 'Français', htmlLang: 'fr-FR', flag: '/flags/fr.svg' },
  de: { name: 'Deutsch', htmlLang: 'de-DE', flag: '/flags/de.svg' },
} as const;

export type Lang = keyof typeof languages;
export const defaultLang: Lang = 'es';
export const langs = Object.keys(languages) as Lang[];

export const homeUrl = (lang: Lang) => (lang === defaultLang ? '/' : `/${lang}/`);

export const links = {
  bestiary: 'https://www.flickr.com/photos/118718979@N03/',
  twitter: 'https://twitter.com/_Mendelius',
  facebook: 'https://www.facebook.com/mendelius',
  googlePlay: 'https://play.google.com/store/apps/details?id=com.mbellido.mendelius',
  privacy: 'https://github.com/Mendelius/Mendelius-privacy-policy/blob/master/privacy.html',
};

export type MenuIcon = 'house' | 'cart' | 'film' | 'bold' | 'user';

// `key` is a page translationKey (see src/content/pages); `href` is an external link.
export interface MenuItem {
  label: string;
  icon?: MenuIcon;
  key?: string;
  href?: string;
  children?: MenuItem[];
}

interface UI {
  tagline: string;
  breadcrumbHome: string;
  menu: string;
  search: string;
  backToTop: string;
  notFound: { title: string; text: string; link: string };
  cookies: { text: string; policy: string; accept: string };
  nav: MenuItem[];
}

export const ui: Record<Lang, UI> = {
  es: {
    tagline: 'Juego de naipes para aprender Genética mendeliana',
    breadcrumbHome: 'Home',
    menu: 'Menu',
    search: 'Buscar...',
    backToTop: 'Volver arriba',
    notFound: { title: 'Página no encontrada', text: 'La página que buscas no existe o ha cambiado de dirección.', link: 'Volver al inicio' },
    cookies: {
      text: 'Este sitio web utiliza cookies para que usted tenga la mejor experiencia de usuario. Si continúa navegando está dando su consentimiento para la aceptación de las mencionadas cookies y la aceptación de nuestra',
      policy: 'política de privacidad',
      accept: 'Aceptar',
    },
    nav: [
      {
        label: 'Juego', icon: 'house', key: 'game',
        children: [
          { label: 'Fundamento Teórico', key: 'theory' },
          { label: 'Instrucciones', key: 'rules' },
          { label: 'Descargas', key: 'downloads' },
          { label: 'Jugar Online', key: 'play' },
        ],
      },
      { label: 'Tienda', icon: 'cart', key: 'shop' },
      { label: 'Multimedia', icon: 'film', key: 'media' },
      { label: 'Bestiario', icon: 'bold', href: links.bestiary },
      { label: 'Contacto', icon: 'user', key: 'contact' },
    ],
  },
  en: {
    tagline: 'Card game to learn Mendelian genetics',
    breadcrumbHome: 'Home',
    menu: 'Menu',
    search: 'Search...',
    backToTop: 'Back to top',
    notFound: { title: 'Page not found', text: 'The page you are looking for does not exist or has moved.', link: 'Back to home' },
    cookies: {
      text: 'This website uses cookies to give you the best user experience. By continuing to browse you consent to the use of these cookies and accept our',
      policy: 'privacy policy',
      accept: 'Accept',
    },
    nav: [
      {
        label: 'Game', icon: 'house', key: 'game',
        children: [
          { label: 'Theoretical Framework', key: 'theory' },
          { label: 'Game Rules', key: 'rules' },
          { label: 'Downloads', key: 'downloads' },
          { label: 'Play Online', key: 'play' },
        ],
      },
      { label: 'Shop', icon: 'cart', key: 'shop' },
      { label: 'Media', icon: 'film', key: 'media' },
      { label: 'Bestiary', icon: 'bold', href: links.bestiary },
      { label: 'Contact', icon: 'user', key: 'contact' },
    ],
  },
  fr: {
    tagline: 'Jeu de cartes pour apprendre la génétique mendélienne',
    breadcrumbHome: 'Home',
    menu: 'Menu',
    search: 'Rechercher...',
    backToTop: 'Haut de page',
    notFound: { title: 'Page introuvable', text: 'La page que vous cherchez n’existe pas ou a changé d’adresse.', link: 'Retour à l’accueil' },
    cookies: {
      text: 'Ce site utilise des cookies pour vous offrir la meilleure expérience utilisateur. En poursuivant votre navigation, vous acceptez l’utilisation de ces cookies et notre',
      policy: 'politique de confidentialité',
      accept: 'Accepter',
    },
    nav: [
      {
        label: 'Jeu', icon: 'house', key: 'game',
        children: [
          { label: 'Fondement Théorique du Jeu', key: 'theory' },
          { label: 'Règle du jeu', key: 'rules' },
          { label: 'Téléchargements', key: 'downloads' },
          { label: 'Jouez en Ligne', key: 'play' },
        ],
      },
      { label: 'Boutique', icon: 'cart', key: 'shop' },
      { label: 'Multimédia', icon: 'film', key: 'media' },
      { label: 'Bestiaire', icon: 'bold', href: links.bestiary },
      { label: 'Contact', icon: 'user', key: 'contact' },
    ],
  },
  de: {
    tagline: 'Kartenspiel zum Erlernen der Mendelschen Genetik',
    breadcrumbHome: 'Home',
    menu: 'Menü',
    search: 'Suchen...',
    backToTop: 'Nach oben',
    notFound: { title: 'Seite nicht gefunden', text: 'Die gesuchte Seite existiert nicht oder wurde verschoben.', link: 'Zur Startseite' },
    cookies: {
      text: 'Diese Website verwendet Cookies, um Ihnen das beste Nutzererlebnis zu bieten. Wenn Sie weiter surfen, stimmen Sie der Verwendung dieser Cookies und unserer',
      policy: 'Datenschutzerklärung',
      accept: 'Akzeptieren',
    },
    nav: [
      {
        label: 'Spiel', icon: 'house', key: 'game',
        children: [
          { label: 'Hintergrundwissen zum Spiel', key: 'theory' },
          { label: 'Spielanleitung', key: 'rules' },
          { label: 'Herunterladen', key: 'downloads' },
          { label: 'Online spielen', key: 'play' },
        ],
      },
      { label: 'Shop', icon: 'cart', key: 'shop' },
      { label: 'Multimedia', icon: 'film', key: 'media' },
      { label: 'Bestiarium', icon: 'bold', href: links.bestiary },
      { label: 'Kontakt', icon: 'user', key: 'contact' },
    ],
  },
};
