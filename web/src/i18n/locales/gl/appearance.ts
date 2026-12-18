import type { Messages } from '../es'

export const appearance: Messages['appearance'] = {
  title: 'Personalizar',
  mode: 'Modo',
  light: '☀ Claro',
  dark: '☾ Escuro',
  palette: 'Paleta',
  palettes: {
    diamond: 'Diamante',
    pearl: 'Perla',
    platinum: 'Platino',
    watch: 'Reloxo LCD',
    twilight: 'Solpor',
    custom: 'Personalizada',
  },
  frame: 'Marco das ventás',
  frames: {
    pixel: 'Píxel',
    double: 'Dobre',
    rounded: 'Redondeado',
    bevel: 'Relevo',
    studs: 'Remaches',
    shadow: 'Sombra',
    soft: 'Suave',
  },
  background: 'Fondo',
  patterns: {
    dots: 'Puntos',
    stripes: 'Raias',
    grid: 'Cuadrícula',
    plain: 'Liso',
  },
  colors: 'Cores',
  colorsHint:
    'Cambia calquera cor para crear a túa paleta personalizada a partir da actual. Gárdase por separado para o modo claro e o escuro.',
  colorRoles: {
    bg: 'Fondo',
    pattern: 'Debuxo do fondo',
    surface: 'Paneis',
    text: 'Texto',
    frame: 'Contorno',
    ring: 'Bordo interior',
    accent: 'Cor principal',
    select: 'Cursor',
    console: 'Consola',
  },
}
