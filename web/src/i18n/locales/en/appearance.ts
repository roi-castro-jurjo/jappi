import type { Messages } from '../es'

export const appearance: Messages['appearance'] = {
  title: 'Customize',
  mode: 'Mode',
  light: '☀ Light',
  dark: '☾ Dark',
  palette: 'Palette',
  palettes: {
    diamond: 'Diamond',
    pearl: 'Pearl',
    platinum: 'Platinum',
    watch: 'LCD Watch',
    twilight: 'Twilight',
    custom: 'Custom',
  },
  frame: 'Window frame',
  frames: {
    pixel: 'Pixel',
    double: 'Double',
    rounded: 'Rounded',
    bevel: 'Bevel',
    studs: 'Studs',
    shadow: 'Shadow',
    soft: 'Soft',
  },
  background: 'Background',
  patterns: {
    dots: 'Dots',
    stripes: 'Stripes',
    grid: 'Grid',
    plain: 'Plain',
  },
  colors: 'Colors',
  colorsHint:
    'Change any color to create your custom palette from the current one. Light and dark modes are saved separately.',
  colorRoles: {
    bg: 'Background',
    pattern: 'Background pattern',
    surface: 'Panels',
    text: 'Text',
    frame: 'Outline',
    ring: 'Inner border',
    accent: 'Main color',
    select: 'Cursor',
    console: 'Console',
  },
}
