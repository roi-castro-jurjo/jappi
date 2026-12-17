import type { Messages } from '../es'

export const appearance: Messages['appearance'] = {
  title: 'Personalitza',
  mode: 'Mode',
  light: '☀ Clar',
  dark: '☾ Fosc',
  palette: 'Paleta',
  palettes: {
    diamond: 'Diamant',
    pearl: 'Perla',
    platinum: 'Platí',
    watch: 'Rellotge LCD',
    twilight: 'Capvespre',
    custom: 'Personalitzada',
  },
  frame: 'Marc de les finestres',
  frames: {
    pixel: 'Píxel',
    double: 'Doble',
    rounded: 'Arrodonit',
    bevel: 'Relleu',
    studs: 'Reblons',
    shadow: 'Ombra',
    soft: 'Suau',
  },
  background: 'Fons',
  patterns: {
    dots: 'Punts',
    stripes: 'Ratlles',
    grid: 'Quadrícula',
    plain: 'Llis',
  },
  colors: 'Colors',
  colorsHint:
    'Canvia qualsevol color per crear la teva paleta personalitzada a partir de l’actual. Es desa per separat per al mode clar i el fosc.',
  colorRoles: {
    bg: 'Fons',
    pattern: 'Dibuix del fons',
    surface: 'Panells',
    text: 'Text',
    frame: 'Contorn',
    ring: 'Vora interior',
    accent: 'Color principal',
    select: 'Cursor',
    console: 'Consola',
  },
}
