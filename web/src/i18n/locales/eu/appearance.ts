import type { Messages } from '../es'

export const appearance: Messages['appearance'] = {
  title: 'Pertsonalizatu',
  mode: 'Modua',
  light: '☀ Argia',
  dark: '☾ Iluna',
  palette: 'Paleta',
  palettes: {
    diamond: 'Diamantea',
    pearl: 'Perla',
    platinum: 'Platinoa',
    watch: 'LCD erlojua',
    twilight: 'Ilunabarra',
    custom: 'Pertsonalizatua',
  },
  frame: 'Leihoen markoa',
  frames: {
    pixel: 'Pixela',
    double: 'Bikoitza',
    rounded: 'Biribildua',
    bevel: 'Erliebea',
    studs: 'Errematxeak',
    shadow: 'Itzala',
    soft: 'Leuna',
  },
  background: 'Atzeko planoa',
  patterns: {
    dots: 'Puntuak',
    stripes: 'Marrak',
    grid: 'Sareta',
    plain: 'Laua',
  },
  colors: 'Koloreak',
  colorsHint:
    'Aldatu edozein kolore uneko paletatik abiatuta zure paleta pertsonalizatua sortzeko. Modu argirako eta ilunerako bereizita gordetzen da.',
  colorRoles: {
    bg: 'Atzeko planoa',
    pattern: 'Atzeko planoko marrazkia',
    surface: 'Panelak',
    text: 'Testua',
    frame: 'Ingerada',
    ring: 'Barneko ertza',
    accent: 'Kolore nagusia',
    select: 'Kurtsorea',
    console: 'Kontsola',
  },
}
