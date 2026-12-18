import type { RomFile, RomHeader } from '../storage/romLibrary'

export type RomRegion =
  | 'japan'
  | 'usa'
  | 'europe'
  | 'korea'
  | 'china'
  | 'germany'
  | 'france'
  | 'italy'
  | 'spain'
  | 'netherlands'
  | 'australia'
  | 'international'

const REGION_BY_LETTER: Record<string, RomRegion> = {
  J: 'japan',
  E: 'usa',
  T: 'usa',
  P: 'europe',
  V: 'europe',
  X: 'europe',
  Y: 'europe',
  Z: 'europe',
  K: 'korea',
  C: 'china',
  D: 'germany',
  F: 'france',
  I: 'italy',
  S: 'spain',
  H: 'netherlands',
  U: 'australia',
  O: 'international',
}

const MAKERS: Record<string, string> = {
  '01': 'Nintendo',
  '08': 'Capcom',
  '41': 'Ubisoft',
  '4F': 'Eidos',
  '52': 'Activision',
  '5D': 'Midway',
  '69': 'Electronic Arts',
  '70': 'Atari',
  '78': 'THQ',
  '8P': 'Sega',
  A4: 'Konami',
  AF: 'Namco Bandai',
  B2: 'Bandai',
  C8: 'Koei',
  E9: 'Natsume',
  EB: 'Atlus',
  GD: 'Square Enix',
}

export function regionOf(header: RomHeader): RomRegion | null {
  return REGION_BY_LETTER[header.gameCode[3]] ?? null
}

export function makerName(header: RomHeader): string | null {
  return MAKERS[header.makerCode] ?? null
}

export function duplicatesOf(rom: RomFile, roms: RomFile[]): RomFile[] {
  if (!rom.header) return []
  const { gameCode, revision } = rom.header
  return roms.filter(
    (other) => other.name !== rom.name && other.header?.gameCode === gameCode && other.header.revision === revision,
  )
}
