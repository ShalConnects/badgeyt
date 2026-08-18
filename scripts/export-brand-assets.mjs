import sharp from 'sharp'

const source =
  process.argv[2] ||
  'C:/Users/salau/OneDrive/Documents/ChatGPT Image Aug 18, 2026, 12_45_59 PM.png'

const out = 'public/brand'
const sizes = [
  ['badgeyt-logo.png', 1024],
  ['badgeyt-mark.png', 512],
  ['badgeyt-mark-120.png', 120],
  ['badgeyt-icon-32.png', 32],
]

for (const [name, size] of sizes) {
  await sharp(source).resize(size, size).png().toFile(`${out}/${name}`)
  console.log(`Created ${out}/${name} (${size}px)`)
}

await sharp(source).resize(32, 32).png().toFile('public/favicon.png')
console.log('Created public/favicon.png (32px)')
