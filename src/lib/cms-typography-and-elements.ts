/*
Por qué te di este código: centraliza los tipos, tipografías seguras, catálogo de iconos y generador de estilos CSS para las secciones y partes globales de la landing.
Qué lógica usé: define mapas y funciones puras que convierten ajustes del CMS (fuentes, tamaños, colores, elementos posicionables, carrusel, tarjetas, header, footer, anuncios y formulario) en estilos y nodos React seguros sin romper el diseño original.
Por qué este enfoque: evita duplicar tipos o reglas de validación CSS entre componentes de servidor y cliente dentro del sitio público.
Qué hace paso a paso: exporta tipos TypeScript compartidos, resuelve fuentes del sistema sin llamadas externas, renderiza iconos Lucide por clave y construye objetos CSSProperties seguros por sección.
*/

// código nuevo edizon
import { createElement, type CSSProperties } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  AtSign,
  Award,
  BadgeCheck,
  Bell,
  BookOpen,
  Bookmark,
  Briefcase,
  BriefcaseBusiness,
  Building2,
  Calendar,
  Camera,
  ChartBar,
  ChartLine,
  ChartPie,
  Check,
  ChevronRight,
  ChevronsRight,
  CircleCheck,
  CircleHelp,
  CirclePlay,
  CirclePlus,
  ClipboardCheck,
  Clock,
  Cloud,
  Code,
  Compass,
  Cpu,
  CreditCard,
  Crown,
  Database,
  DollarSign,
  Download,
  ExternalLink,
  Eye,
  FileCheck,
  FilePen,
  FileText,
  Film,
  Filter,
  Flag,
  Flame,
  FolderCheck,
  Gavel,
  Gem,
  Globe,
  Globe2,
  Handshake,
  Headphones,
  Heart,
  Home,
  Image,
  Info,
  KeyRound,
  Landmark,
  Laptop,
  Layers,
  LayoutGrid,
  Lightbulb,
  Link2,
  List,
  ListChecks,
  LockKeyhole,
  Mail,
  Map,
  MapPin,
  Medal,
  Megaphone,
  MessageCircle,
  Moon,
  Newspaper,
  Palette,
  PenTool,
  Phone,
  PhoneCall,
  Rocket,
  Scale,
  ScrollText,
  Search,
  Send,
  Settings,
  Share2,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Stamp,
  Star,
  Sun,
  Tag,
  Target,
  ThumbsUp,
  TrendingUp,
  TriangleAlert,
  Trophy,
  Upload,
  UserCheck,
  UserPlus,
  Users,
  Video,
  Wrench,
  Zap,
  type LucideIcon,
} from 'lucide-react';
// código nuevo edizon
export type Asset = { id?: string; url: string; alt: string | null; width?: number | null; height?: number | null; widths?: number[] };

export type FontFamilyKey =
  | 'montserrat'
  | 'playfair'
  | 'editorial-serif'
  | 'classic-serif'
  | 'modern-sans'
  | 'geometric-sans'
  | 'humanist-sans'
  | 'condensed'
  | 'system'
  | 'mono';

export const CMS_FONT_FAMILIES: Record<FontFamilyKey, string> = {
  montserrat: 'var(--font-montserrat), "Montserrat", system-ui, -apple-system, sans-serif',
  playfair: '"Playfair Display", Georgia, "Times New Roman", serif',
  'editorial-serif': 'Georgia, "Times New Roman", "Liberation Serif", serif',
  'classic-serif': '"Palatino Linotype", "Book Antiqua", Palatino, Georgia, serif',
  'modern-sans': '"Inter", "Segoe UI", system-ui, -apple-system, sans-serif',
  'geometric-sans': '"Futura", "Century Gothic", "Trebuchet MS", sans-serif',
  'humanist-sans': '"Gill Sans", "Optima", "Segoe UI", sans-serif',
  condensed: '"Arial Narrow", "Roboto Condensed", system-ui, sans-serif',
  system: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  mono: '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
};

export type BlockStyle = {
  background?: string;
  bgGradientEnabled?: boolean;
  bgGradientFrom?: string;
  bgGradientTo?: string;
  bgGradientAngle?: number;
  textColor?: string;
  accentColor?: string;
  align?: 'left' | 'center' | 'right';
  spacing?: 'compact' | 'normal' | 'spacious';
  fontFamily?: FontFamilyKey;
  fontSize?: number;
  headingSize?: number;
  buttonBg?: string;
  buttonColor?: string;
  backgroundImageId?: string;
  backgroundPosition?: string;
  backgroundFit?: 'cover' | 'contain';
  overlayColor?: string;
  overlayOpacity?: number;
  paddingTop?: number;
  paddingBottom?: number;
  paddingX?: number;
  maxWidthPx?: number;
  minHeightPx?: number;
  borderRadius?: number;
  borderColor?: string;
  borderWidth?: number;
  shadow?: 'none' | 'soft' | 'strong';
  animation?: 'none' | 'fade-in' | 'slide-up' | 'slide-left' | 'zoom-in' | 'bounce';
  animationDurationMs?: number;
};

export type CarouselSlide = {
  title?: string;
  subtitle?: string;
  text?: string;
  badge?: string;
  icon?: string;
  rating?: number;
  imageId?: string;
  // código nuevo edizon
  imageUrl?: string;
  imageFit?: 'cover' | 'contain';
  imagePosition?: string;
  buttonLabel?: string;
  buttonHref?: string;
  openInNewTab?: boolean;
  buttonVariant?: 'solid' | 'outline' | 'ghost';
  buttonBg?: string;
  buttonColor?: string;
  cardBg?: string;
  cardText?: string;
  borderColor?: string;
  accentColor?: string;
  overlayColor?: string;
};

export type CarouselConfig = {
  style?: 'cards' | 'images' | 'text-ticker' | 'split' | 'testimonials' | 'marquee' | 'coverflow';
  slidesPerView?: number;
  mobileSlidesPerView?: number;
  transition?: 'slide' | 'fade' | 'scale' | 'vertical' | 'marquee';
  autoplay?: boolean;
  draggable?: boolean;
  pauseOnHover?: boolean;
  loop?: boolean;
  showPause?: boolean;
  direction?: 'ltr' | 'rtl';
  intervalMs?: number;
  showArrows?: boolean;
  arrowsPosition?: 'sides' | 'top-right' | 'bottom';
  showDots?: boolean;
  dotsStyle?: 'dots' | 'bars' | 'numbers' | 'progress';
  imageLayout?: 'top' | 'left' | 'right' | 'background';
  contentAlign?: 'left' | 'center' | 'right';
  heightPx?: number;
  gapPx?: number;
  borderRadius?: number;
  shadow?: 'none' | 'soft' | 'strong';
  overlayOpacity?: number;
  titleSizePx?: number;
  textSizePx?: number;
  fontFamily?: FontFamilyKey;
  arrowBg?: string;
  arrowColor?: string;
  dotColor?: string;
  dotActiveColor?: string;
  slides?: CarouselSlide[];
};

export type ListElementItem = {
  id?: string;
  text: string;
  description?: string;
  icon?: string;
  badge?: string;
  href?: string;
  iconColor?: string;
  textColor?: string;
};

export type ListElementConfig = {
  style?: 'icons' | 'checks' | 'numbered' | 'pills' | 'cards' | 'timeline' | 'bullets';
  layout?: 'vertical' | 'horizontal' | 'grid-2' | 'grid-3';
  gapPx?: number;
  iconSize?: number;
  iconColor?: string;
  iconBg?: string;
  iconShape?: 'none' | 'circle' | 'rounded';
  itemBg?: string;
  itemBorderColor?: string;
  itemRadius?: number;
  dividers?: boolean;
  fontSize?: number;
  fontFamily?: FontFamilyKey;
  textColor?: string;
  align?: 'left' | 'center' | 'right';
  items?: ListElementItem[];
};

// código nuevo edizon
export type TableElementConfig = {
  headers: string[];
  rows: string[][];
  headerBg?: string;
  headerColor?: string;
  stripeBg?: string;
  borderColor?: string;
  borderRadius?: number;
};

export type ChartElementConfig = {
  chartType: 'bar' | 'horizontal-bar' | 'line' | 'donut' | 'kpi';
  title?: string;
  showValues?: boolean;
  showLegend?: boolean;
  accentColor?: string;
  items: { label: string; value: number; color?: string }[];
};

export type FormElementConfig = {
  title?: string;
  submitLabel?: string;
  buttonBg?: string;
  buttonColor?: string;
  recipientEmail?: string;
  whatsappNumber?: string;
  fields: {
    id: string;
    label: string;
    type: 'text' | 'email' | 'tel' | 'textarea' | 'select';
    placeholder?: string;
    required?: boolean;
    options?: string[];
  }[];
};

export type BlockElement = {
  id: string;
  type: 'image' | 'text' | 'button' | 'icon' | 'carousel' | 'card' | 'shape' | 'badge' | 'video' | 'divider' | 'spacer' | 'list' | 'table' | 'chart' | 'frame' | 'form';
  placement: 'flow-top' | 'flow-bottom' | 'flow-left' | 'flow-right' | 'free';
  locked?: boolean;
  xPct?: number;
  yPct?: number;
  widthPct?: number;
  widthPx?: number;
  heightPx?: number;
  zIndex?: number;
  rotation?: number;
  opacity?: number;
  paddingPx?: number;
  borderRadius?: number;
  borderWidth?: number;
  borderStyle?: 'solid' | 'dashed' | 'dotted';
  shadow?: 'none' | 'soft' | 'strong' | 'glow';
  animation?: 'none' | 'fade-in' | 'slide-up' | 'slide-left' | 'slide-right' | 'zoom-in' | 'pop' | 'float';
  animationDurationMs?: number;
  backdropBlur?: number;
  imageId?: string;
  // código nuevo edizon
  imageUrl?: string;
  imageFit?: 'cover' | 'contain';
  imagePosition?: string;
  imageZoom?: number;
  frameKind?: 'circle' | 'arch' | 'rounded' | 'pill' | 'diamond' | 'hexagon' | 'polaroid';
  alt?: string;
  text?: string;
  title?: string;
  subtitle?: string;
  badge?: string;
  href?: string;
  openInNewTab?: boolean;
  buttonLabel?: string;
  buttonHref?: string;
  buttonBg?: string;
  buttonColor?: string;
  buttonVariant?: 'solid' | 'outline' | 'ghost' | 'glass';
  icon?: string;
  iconPosition?: 'left' | 'right';
  color?: string;
  bgColor?: string;
  bgGradientFrom?: string;
  bgGradientTo?: string;
  bgGradientAngle?: number;
  borderColor?: string;
  fontSize?: number;
  fontFamily?: FontFamilyKey;
  fontWeight?: '300' | '400' | '500' | '600' | '700' | '800' | '900';
  fontStyle?: 'normal' | 'italic';
  textTransform?: 'none' | 'uppercase' | 'capitalize';
  letterSpacing?: number;
  lineHeight?: number;
  textDecoration?: 'none' | 'underline' | 'line-through';
  textEffect?: 'none' | 'shadow' | 'lift' | 'hollow' | 'highlight' | 'neon';
  textEffectColor?: string;
  align?: 'left' | 'center' | 'right';
  shapeKind?: 'rect' | 'circle' | 'pill' | 'ring' | 'triangle' | 'diamond' | 'pentagon' | 'hexagon' | 'star' | 'arrow-right' | 'blob' | 'line';
  sides?: number;
  dividerThickness?: number;
  videoUrl?: string;
  carousel?: CarouselConfig;
  listConfig?: ListElementConfig;
  tableConfig?: TableElementConfig;
  chartConfig?: ChartElementConfig;
  formConfig?: FormElementConfig;
};

export type TextSlotStyle = {
  color?: string;
  bgColor?: string;
  bgGradientFrom?: string;
  bgGradientTo?: string;
  bgGradientAngle?: number;
  fontSize?: number;
  fontFamily?: FontFamilyKey;
  fontWeight?: '300' | '400' | '500' | '600' | '700' | '800' | '900';
  fontStyle?: 'normal' | 'italic';
  textTransform?: 'none' | 'uppercase' | 'capitalize';
  letterSpacing?: number;
  lineHeight?: number;
  textDecoration?: 'none' | 'underline' | 'line-through';
  textEffect?: 'none' | 'shadow' | 'lift' | 'hollow' | 'highlight' | 'neon';
  textEffectColor?: string;
  animation?: 'none' | 'fade-in' | 'slide-up' | 'zoom-in';
  opacity?: number;
  align?: 'left' | 'center' | 'right';
  tx?: number;
  ty?: number;
  widthPx?: number;
  heightPx?: number;
  rotation?: number;
  zIndex?: number;
  borderRadius?: number;
  borderWidth?: number;
  borderColor?: string;
  borderStyle?: 'solid' | 'dashed' | 'dotted';
  paddingPx?: number;
  href?: string;
  openInNewTab?: boolean;
  hidden?: boolean;
};

// código nuevo edizon
export type NativeImageOverride = {
  imageId?: string;
  tx?: number;
  ty?: number;
  widthPx?: number;
  heightPx?: number;
  rotation?: number;
  zIndex?: number;
  borderRadius?: number;
  borderWidth?: number;
  borderColor?: string;
  borderStyle?: 'solid' | 'dashed' | 'dotted';
  opacity?: number;
  objectFit?: 'cover' | 'contain';
  objectPosition?: string;
  imageZoom?: number;
  animation?: 'none' | 'fade-in' | 'slide-up' | 'zoom-in' | 'float';
  hidden?: boolean;
};

// código nuevo edizon
export type NativeBoxOverride = {
  tx?: number;
  ty?: number;
  widthPx?: number;
  heightPx?: number;
  rotation?: number;
  zIndex?: number;
  color?: string;
  bgColor?: string;
  bgGradientFrom?: string;
  bgGradientTo?: string;
  bgGradientAngle?: number;
  transparentBg?: boolean;
  borderRadius?: number;
  borderWidth?: number;
  borderColor?: string;
  borderStyle?: 'solid' | 'dashed' | 'dotted' | 'none';
  opacity?: number;
  paddingPx?: number;
  hidden?: boolean;
};

export type HeroCarouselItem = {
  label: string;
  href?: string;
  subtitle?: string;
  text?: string;
  badge?: string;
  imageId?: string;
  icon?: string;
  buttonLabel?: string;
};

export type CardItem = {
  title: string;
  subtitle?: string;
  badge?: string;
  text?: string;
  icon?: string;
  imageId?: string;
  imageHeightPx?: number;
  imageFit?: 'cover' | 'contain';
  buttonLabel?: string;
  buttonHref?: string;
  openInNewTab?: boolean;
  buttonBg?: string;
  buttonColor?: string;
  cardBg?: string;
  cardText?: string;
  borderColor?: string;
};

export type GlobalNavChild = {
  label: string;
  href: string;
  icon?: string;
  openInNewTab?: boolean;
};

export type GlobalNavItem = {
  label: string;
  href: string;
  icon?: string;
  openInNewTab?: boolean;
  children?: GlobalNavChild[];
};

export type HeaderConfig = {
  showTopbar?: boolean;
  topbarBg?: string;
  topbarText?: string;
  topbarLocationText?: string;
  topbarLocationHref?: string;
  topbarPhone?: string;
  topbarEmail?: string;
  showLanguageSwitch?: boolean;
  headerBg?: string;
  headerText?: string;
  accentColor?: string;
  logoId?: string | null;
  logoHeightPx?: number;
  logoAlt?: string;
  ctaVisible?: boolean;
  ctaLabel?: string;
  ctaHref?: string;
  ctaBg?: string;
  ctaColor?: string;
  items?: GlobalNavItem[];
  mobile?: {
    style?: 'dropdown' | 'drawer' | 'fullscreen';
    showTopbar?: boolean;
    bgColor?: string;
    textColor?: string;
    menuLabel?: string;
    ctaVisible?: boolean;
    ctaLabel?: string;
    ctaHref?: string;
  };
};

export type FooterColumn = {
  id: string;
  title: string;
  links: { label: string; href: string; openInNewTab?: boolean }[];
};

export type FooterConfig = {
  bgColor?: string;
  textColor?: string;
  accentColor?: string;
  brandTitle?: string;
  brandAccent?: string;
  brandDescription?: string;
  showSocials?: boolean;
  socials?: { label: string; href: string }[];
  columns?: FooterColumn[];
  showContactColumn?: boolean;
  contactTitle?: string;
  showOffices?: boolean;
  contacts?: { label: string; href: string }[];
  offices?: { label: string; address: string; href?: string }[];
  disclaimer?: string;
  privacyLabel?: string;
  privacyHref?: string;
  showBackToTop?: boolean;
  backToTopLabel?: string;
};

export type SiteAnnouncement = {
  id: string;
  enabled: boolean;
  title: string;
  message?: string;
  imageId?: string | null;
  imageAlt?: string;
  imagePosition?: 'left' | 'top' | 'background';
  placement: 'top-bar' | 'after-hero' | 'before-footer' | 'floating-bottom' | 'modal';
  scope: 'all' | 'home' | 'selected';
  pages?: string[];
  ctaLabel?: string;
  ctaHref?: string;
  openInNewTab?: boolean;
  bgColor?: string;
  textColor?: string;
  buttonBg?: string;
  buttonColor?: string;
  dismissible?: boolean;
  size?: 'compact' | 'normal' | 'large';
};

export type ContactFormField = {
  id: string;
  name: string;
  label: string;
  type: 'text' | 'email' | 'tel' | 'select' | 'textarea' | 'checkbox' | 'date';
  placeholder?: string;
  required?: boolean;
  width?: 'full' | 'half';
  options?: string[];
};

export type ContactFormDelivery = {
  saveToCms?: boolean;
  recipientEmail?: string;
  emailSubject?: string;
  whatsappEnabled?: boolean;
  whatsappNumber?: string;
  whatsappIntro?: string;
  webhookEnabled?: boolean;
  webhookUrl?: string;
};

export type ContactFormConfig = {
  eyebrow?: string;
  heading?: string;
  intro?: string;
  notice?: string;
  privacyText?: string;
  privacyLabel?: string;
  privacyHref?: string;
  privacySuffix?: string;
  nativeFields?: Record<string,string>;
  submitLabel?: string;
  buttonBg?: string;
  buttonText?: string;
  successHeading?: string;
  successMessage?: string;
  errorMessage?: string;
  footnote?: string;
  fields?: ContactFormField[];
  delivery?: ContactFormDelivery;
};

const HEX_COLOR = /^#[0-9a-fA-F]{6}$/;
const SPACING_MAP: Record<NonNullable<BlockStyle['spacing']>, string> = {
  compact: '36px',
  normal: '72px',
  spacious: '112px',
};

// Qué hace: valida una URL editorial segura para enlaces en la landing.
// Para qué: evitar inyección de esquemas javascript: o URLs rotas al renderizar botones y anuncios.
// Pasos: comprueba que empiece por /, #, https://, mailto: o tel: y no contenga espacios ni barras invertidas.
// Cómo cambiarla: agrega otro protocolo seguro si en el futuro necesitas enlazar esquemas adicionales.
export function safeHref(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const path = value.trim();
  return /^(?:\/(?!\/)|#|https:\/\/|mailto:|tel:)/i.test(path) && !/[\s\\]/.test(path) ? path : undefined;
}

// Qué hace: resuelve la ruta pública de un Asset del CMS para vista previa o sitio publicado.
// Para qué: usar exactamente el mismo prefijo (/preview/... o /cms-media/...) en imágenes de fondo y anuncios.
// Pasos: inspecciona la URL del Asset y la normaliza hacia la ruta accesible del frontend de la landing.
// Cómo cambiarla: actualiza el patrón si cambia la ruta del proxy de imágenes del CMS.
// código nuevo edizon
export function resolveAssetUrl(asset?: Asset | null): string | undefined {
  if (!asset?.url) return undefined;
  if (/^data:image\/(?:avif|gif|jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(asset.url)) return asset.url;
  if (/^\/preview\/[a-f0-9-]{36}\/media\/[a-f0-9-]{36}$/i.test(asset.url)) return asset.url;
  if (/^\/api\/v1\/public\/media\/[a-f0-9-]{36}$/i.test(asset.url)) {
    return '/cms-media/' + asset.url.split('/').at(-1);
  }
  return undefined;
}

export const cmsAsset = resolveAssetUrl;

const CMS_ICON_MAP: Record<string, LucideIcon> = {
  'arrow-right': ArrowRight,
  'arrow-up-right': ArrowUpRight,
  'chevron-right': ChevronRight,
  'chevrons-right': ChevronsRight,
  'external-link': ExternalLink,
  shield: ShieldCheck,
  'shield-alert': ShieldAlert,
  scale: Scale,
  gavel: Gavel,
  landmark: Landmark,
  stamp: Stamp,
  'file-text': FileText,
  'file-check': FileCheck,
  'file-pen': FilePen,
  'folder-check': FolderCheck,
  'clipboard-check': ClipboardCheck,
  'scroll-text': ScrollText,
  award: Award,
  'badge-check': BadgeCheck,
  crown: Crown,
  trophy: Trophy,
  medal: Medal,
  target: Target,
  'trending-up': TrendingUp,
  briefcase: BriefcaseBusiness,
  'briefcase-simple': Briefcase,
  handshake: Handshake,
  building: Building2,
  compass: Compass,
  clock: Clock,
  calendar: Calendar,
  mail: Mail,
  phone: Phone,
  'phone-call': PhoneCall,
  'message-circle': MessageCircle,
  send: Send,
  'at-sign': AtSign,
  headphones: Headphones,
  globe: Globe2,
  'globe-alt': Globe,
  'map-pin': MapPin,
  map: Map,
  home: Home,
  lock: LockKeyhole,
  key: KeyRound,
  users: Users,
  'user-check': UserCheck,
  'user-plus': UserPlus,
  'book-open': BookOpen,
  newspaper: Newspaper,
  lightbulb: Lightbulb,
  sparkles: Sparkles,
  zap: Zap,
  flame: Flame,
  gem: Gem,
  rocket: Rocket,
  star: Star,
  heart: Heart,
  'thumbs-up': ThumbsUp,
  megaphone: Megaphone,
  bell: Bell,
  flag: Flag,
  bookmark: Bookmark,
  tag: Tag,
  check: Check,
  'circle-check': CircleCheck,
  'circle-plus': CirclePlus,
  'circle-help': CircleHelp,
  info: Info,
  alert: TriangleAlert,
  eye: Eye,
  search: Search,
  filter: Filter,
  settings: Settings,
  wrench: Wrench,
  laptop: Laptop,
  smartphone: Smartphone,
  camera: Camera,
  image: Image,
  film: Film,
  play: CirclePlay,
  video: Video,
  share: Share2,
  link: Link2,
  download: Download,
  upload: Upload,
  layers: Layers,
  grid: LayoutGrid,
  list: List,
  'list-checks': ListChecks,
  'credit-card': CreditCard,
  dollar: DollarSign,
  'chart-pie': ChartPie,
  'chart-bar': ChartBar,
  'chart-line': ChartLine,
  database: Database,
  cloud: Cloud,
  code: Code,
  cpu: Cpu,
  'pen-tool': PenTool,
  palette: Palette,
  sun: Sun,
  moon: Moon,
};

// código nuevo edizon
// Qué hace: convierte cualquier nombre de icono elegido en el CMS en un componente Lucide SVG real.
// Para qué: permitir elegir entre más de 90 iconos en listas, botones, tarjetas, pilares, menús y elementos.
// Pasos: busca el nombre normalizado en CMS_ICON_MAP y devuelve el icono con tamaño y trazo uniforme.
// Cómo cambiarla: añade nuevas claves importadas en CMS_ICON_MAP.
export function renderCmsIcon(name?: string, size = 18) {
  if (!name) return null;
  const Icon = CMS_ICON_MAP[name];
  if (!Icon) return null;
  return createElement(Icon, { size, strokeWidth: 1.65, 'aria-hidden': true as const });
}

// Qué hace: transforma la configuración visual de una sección en propiedades CSS y variables personalizadas.
// Para qué: aplicar colores, tipografía, tamaños, espaciados, bordes e imagen de fondo sobre la sección real.
// Pasos: valida colores hexadecimales, resuelve la fuente e imagen de fondo y arma el objeto CSSProperties.
// Cómo cambiarla: agrega nuevas variables CSS si incorporas controles adicionales en el inspector de diseño.
export function buildBlockInlineStyle(
  style?: BlockStyle,
  assets?: Record<string, Asset>,
  blockId?: string,
): CSSProperties | undefined {
  if (!style) return undefined;
  const output: CSSProperties & Record<string, string> = {};
  if (style.background && HEX_COLOR.test(style.background)) output.backgroundColor = style.background;
  if (style.textColor && HEX_COLOR.test(style.textColor)) output.color = style.textColor;
  if (style.accentColor && HEX_COLOR.test(style.accentColor)) output['--cms-block-accent'] = style.accentColor;
  if (style.buttonBg && HEX_COLOR.test(style.buttonBg)) output['--cms-btn-bg'] = style.buttonBg;
  if (style.buttonColor && HEX_COLOR.test(style.buttonColor)) output['--cms-btn-color'] = style.buttonColor;
  if (style.fontFamily && Object.hasOwn(CMS_FONT_FAMILIES, style.fontFamily)) {
    output['--cms-block-font'] = CMS_FONT_FAMILIES[style.fontFamily];
    output.fontFamily = CMS_FONT_FAMILIES[style.fontFamily];
  }
  if (typeof style.fontSize === 'number' && style.fontSize >= 12 && style.fontSize <= 32) {
    output['--cms-block-text-size'] = `${style.fontSize}px`;
  }
  if (typeof style.headingSize === 'number' && style.headingSize >= 20 && style.headingSize <= 80) {
    output['--cms-block-heading-size'] = `${style.headingSize}px`;
  }
  if (style.align === 'left' || style.align === 'center' || style.align === 'right') output.textAlign = style.align;
  if (style.spacing && Object.hasOwn(SPACING_MAP, style.spacing)) output.paddingBlock = SPACING_MAP[style.spacing];
  if (typeof style.paddingTop === 'number' && style.paddingTop >= 0 && style.paddingTop <= 200) {
    output.paddingTop = `${style.paddingTop}px`;
  }
  if (typeof style.paddingBottom === 'number' && style.paddingBottom >= 0 && style.paddingBottom <= 200) {
    output.paddingBottom = `${style.paddingBottom}px`;
  }
  if (typeof style.paddingX === 'number' && style.paddingX >= 0 && style.paddingX <= 160) {
    output.paddingInline = `${style.paddingX}px`;
  }
  if (typeof style.maxWidthPx === 'number' && style.maxWidthPx >= 480 && style.maxWidthPx <= 1920) {
    output['--cms-block-max-width'] = `${style.maxWidthPx}px`;
  }
  if (typeof style.minHeightPx === 'number' && style.minHeightPx > 0 && style.minHeightPx <= 1600) {
    output.minHeight = `${style.minHeightPx}px`;
  }
  if (typeof style.animationDurationMs === 'number' && style.animationDurationMs >= 200 && style.animationDurationMs <= 3000) {
    output['--cms-anim-duration'] = `${style.animationDurationMs}ms`;
  }
  if (typeof style.borderRadius === 'number' && style.borderRadius >= 0 && style.borderRadius <= 40) {
    output.borderRadius = `${style.borderRadius}px`;
  }
  if (style.borderColor && HEX_COLOR.test(style.borderColor) && typeof style.borderWidth === 'number' && style.borderWidth > 0) {
    output.border = `${Math.min(12, style.borderWidth)}px solid ${style.borderColor}`;
  }
  if (style.shadow === 'soft') {
    output.boxShadow = '0 12px 32px rgba(20, 15, 12, 0.1)';
  } else if (style.shadow === 'strong') {
    output.boxShadow = '0 22px 54px rgba(20, 15, 12, 0.22)';
  }

  const hasGradient = Boolean(
    style.bgGradientEnabled && style.bgGradientFrom && style.bgGradientTo &&
    HEX_COLOR.test(style.bgGradientFrom) && HEX_COLOR.test(style.bgGradientTo),
  );
  const angle = typeof style.bgGradientAngle === 'number' ? style.bgGradientAngle : 135;
  const gradientCss = hasGradient ? `linear-gradient(${angle}deg, ${style.bgGradientFrom}, ${style.bgGradientTo})` : undefined;

  if (style.backgroundImageId && assets && blockId) {
    const bgAsset = assets[`block:${blockId}:style.backgroundImageId`];
    const bgUrl = resolveAssetUrl(bgAsset);
    if (bgUrl) {
      const overlayHex = style.overlayColor && HEX_COLOR.test(style.overlayColor) ? style.overlayColor : '#16110e';
      const opacity = typeof style.overlayOpacity === 'number' ? Math.min(0.9, Math.max(0, style.overlayOpacity / 100)) : 0.45;
      const r = parseInt(overlayHex.slice(1, 3), 16);
      const g = parseInt(overlayHex.slice(3, 5), 16);
      const b = parseInt(overlayHex.slice(5, 7), 16);
      output.backgroundImage = `linear-gradient(rgba(${r},${g},${b},${opacity}), rgba(${r},${g},${b},${opacity})), url("${bgUrl}")`;
      output.backgroundSize = style.backgroundFit === 'contain' ? 'contain' : 'cover';
      output.backgroundRepeat = 'no-repeat';
      output.backgroundPosition = style.backgroundPosition || 'center';
    } else if (gradientCss) {
      output.backgroundImage = gradientCss;
    }
  } else if (gradientCss) {
    output.backgroundImage = gradientCss;
  }
  return Object.keys(output).length ? output : undefined;
}

// código nuevo edizon
// Qué hace: calcula el clip-path CSS exacto para polígonos, estrellas, flechas y formas geométricas de Canva.
// Para qué: dibujar triángulos, rombos, pentágonos, hexágonos, estrellas y polígonos de N lados sin imágenes externas.
// Pasos: genera puntos trigonométricos regulares cuando se pide polígono o estrella, o devuelve formas precalculadas.
// Cómo cambiarla: agrega nuevas formas al switch si amplías el catálogo de figuras geométricas.
export function buildPolygonClipPath(shapeKind?: BlockElement['shapeKind'], sides?: number): string | undefined {
  if (!shapeKind) return undefined;
  if (shapeKind === 'triangle') return 'polygon(50% 0%, 100% 100%, 0% 100%)';
  if (shapeKind === 'diamond') return 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)';
  if (shapeKind === 'arrow-right') return 'polygon(0% 28%, 62% 28%, 62% 8%, 100% 50%, 62% 92%, 62% 72%, 0% 72%)';
  if (shapeKind === 'star') {
    const spikes = Math.min(12, Math.max(4, sides ?? 5));
    const pts: string[] = [];
    for (let i = 0; i < spikes * 2; i += 1) {
      const r = i % 2 === 0 ? 50 : 21;
      const deg = (i * 180) / spikes - 90;
      const rad = (deg * Math.PI) / 180;
      pts.push(`${(50 + r * Math.cos(rad)).toFixed(1)}% ${(50 + r * Math.sin(rad)).toFixed(1)}%`);
    }
    return `polygon(${pts.join(', ')})`;
  }
  if (shapeKind === 'pentagon' || shapeKind === 'hexagon' || (sides && sides >= 3 && sides <= 12 && shapeKind === 'rect')) {
    const count = shapeKind === 'pentagon' ? 5 : shapeKind === 'hexagon' ? 6 : Math.min(12, Math.max(3, sides ?? 6));
    const pts: string[] = [];
    for (let i = 0; i < count; i += 1) {
      const deg = (i * 360) / count - 90;
      const rad = (deg * Math.PI) / 180;
      pts.push(`${(50 + 50 * Math.cos(rad)).toFixed(1)}% ${(50 + 50 * Math.sin(rad)).toFixed(1)}%`);
    }
    return `polygon(${pts.join(', ')})`;
  }
  return undefined;
}

// código nuevo edizon
// Qué hace: genera estilos de recorte para marcos de fotografía tipo Canva.
// Para qué: encuadrar fotos en círculo, arco arquitectónico, rombo, hexágono, pill o polaroid.
// Pasos: mapea cada variante de frameKind a borderRadius, clipPath y padding característicos.
// Cómo cambiarla: agrega nuevos marcos decorativos dentro de este diccionario.
export function buildFrameClipStyle(frameKind?: BlockElement['frameKind']): CSSProperties {
  if (frameKind === 'circle') return { borderRadius: '999px', overflow: 'hidden' };
  if (frameKind === 'pill') return { borderRadius: '999px', overflow: 'hidden' };
  if (frameKind === 'arch') return { borderRadius: '999px 999px 16px 16px', overflow: 'hidden' };
  if (frameKind === 'diamond') return { clipPath: 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)', overflow: 'hidden' };
  if (frameKind === 'hexagon') return { clipPath: buildPolygonClipPath('hexagon'), overflow: 'hidden' };
  if (frameKind === 'polaroid') return { padding: '12px 12px 34px', backgroundColor: '#ffffff', borderRadius: '8px', boxShadow: '0 14px 30px rgba(22,17,14,0.16)' };
  return { borderRadius: '18px', overflow: 'hidden' };
}

// código nuevo edizon
// Qué hace: devuelve estilos CSS para efectos especiales de texto (sombra, elevado, contorno, resaltado y neón).
// Para qué: replicar los efectos rápidos de texto de la barra superior estilo Canva.
// Pasos: inspecciona el nombre del efecto y construye textShadow, WebkitTextStroke o fondo resaltado.
// Cómo cambiarla: ajusta los colores o profundidades según la identidad visual del sitio.
export function buildTextEffectStyle(effect?: BlockElement['textEffect'], effectColor?: string): CSSProperties {
  const tone = effectColor && HEX_COLOR.test(effectColor) ? effectColor : '#c99354';
  if (effect === 'shadow') return { textShadow: `2px 3px 6px ${tone}88` };
  if (effect === 'lift') return { textShadow: '0 8px 20px rgba(20, 15, 12, 0.34)' };
  if (effect === 'hollow') return { WebkitTextStroke: `1.5px ${tone}`, color: 'transparent' };
  if (effect === 'highlight') return { backgroundColor: `${tone}38`, padding: '2px 8px', borderRadius: '6px' };
  if (effect === 'neon') return { textShadow: `0 0 8px ${tone}, 0 0 18px ${tone}` };
  return {};
}

// código nuevo edizon
// Qué hace: calcula los estilos visuales de caja (degradado, opacidad, rotación, sombra y borde) de un elemento Canva.
// Para qué: compartir una sola función limpia entre los diferentes tipos de elemento dentro de la capa Canva.
// Pasos: traduce las propiedades del BlockElement a CSSProperties válidas y omite las que no estén definidas.
// Cómo cambiarla: agrega nuevas transformaciones o filtros CSS dentro de este objeto retornado.
export function buildElementGradientAndBoxStyle(el: BlockElement): CSSProperties {
  const angle = typeof el.bgGradientAngle === 'number' ? el.bgGradientAngle : 135;
  const hasGradient = Boolean(
    el.bgGradientFrom && el.bgGradientTo && HEX_COLOR.test(el.bgGradientFrom) && HEX_COLOR.test(el.bgGradientTo),
  );
  const shadowValue =
    el.shadow === 'soft'
      ? '0 10px 30px rgba(22, 17, 14, 0.14)'
      : el.shadow === 'strong'
        ? '0 20px 48px rgba(22, 17, 14, 0.28)'
        : el.shadow === 'glow'
          ? '0 0 28px rgba(201, 147, 84, 0.45)'
          : undefined;
  return {
    ...(el.borderRadius !== undefined ? { borderRadius: `${el.borderRadius}px` } : {}),
    ...(typeof el.opacity === 'number' ? { opacity: Math.min(1, Math.max(0, el.opacity / 100)) } : {}),
    ...(typeof el.rotation === 'number' && el.rotation !== 0 ? { transform: `rotate(${el.rotation}deg)` } : {}),
    ...(typeof el.paddingPx === 'number' ? { padding: `${el.paddingPx}px` } : {}),
    ...(el.borderWidth && el.borderWidth > 0
      ? { border: `${el.borderWidth}px ${el.borderStyle ?? 'solid'} ${el.borderColor || '#c99354'}` }
      : {}),
    ...(typeof el.backdropBlur === 'number' && el.backdropBlur > 0
      ? { backdropFilter: `blur(${el.backdropBlur}px)`, WebkitBackdropFilter: `blur(${el.backdropBlur}px)` }
      : {}),
    ...(typeof el.animationDurationMs === 'number' ? { ['--cms-anim-duration' as string]: `${el.animationDurationMs}ms` } : {}),
    ...(hasGradient ? { backgroundImage: `linear-gradient(${angle}deg, ${el.bgGradientFrom}, ${el.bgGradientTo})` } : {}),
    ...(shadowValue ? { boxShadow: shadowValue } : {}),
  };
}
