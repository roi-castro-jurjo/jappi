import sharp from 'sharp'

const ICON_SIZE = 1024

await sharp('build/icon.svg').resize(ICON_SIZE, ICON_SIZE).png().toFile('build/icon.png')
console.log('build/icon.png generated')
