import { mkdir, stat, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const projectRoot = fileURLToPath(new URL('../', import.meta.url))
const sourceDirectory = path.join(projectRoot, 'src', 'assets')
const outputDirectory = path.join(projectRoot, 'public', 'images')
const images = [
  'about-book-clean.png',
  'about-wonder.png',
  'bible-creation.png',
  'bible-david.png',
  'bible-noah.png',
  'faith-grows-together.png',
  'family-photo.png',
  'hero-art.png',
  'home-creation.png',
  'home-david.png',
  'home-noah.png',
  'watch-story-art.png',
]

await mkdir(outputDirectory, { recursive: true })

for (const filename of images) {
  const sourcePath = path.join(sourceDirectory, filename)
  const outputPath = path.join(outputDirectory, filename.replace(/\.png$/, '.webp'))
  const sourceMetadata = await sharp(sourcePath).metadata()
  const sourcePixels = await sharp(sourcePath).ensureAlpha().raw().toBuffer()
  const encoded = await sharp(sourcePath)
    .webp({ lossless: true, effort: 6, exact: true })
    .toBuffer()
  const outputMetadata = await sharp(encoded).metadata()
  const outputPixels = await sharp(encoded).ensureAlpha().raw().toBuffer()

  if (
    sourceMetadata.width !== outputMetadata.width
    || sourceMetadata.height !== outputMetadata.height
    || !sourcePixels.equals(outputPixels)
  ) {
    throw new Error(`Lossless image verification failed for ${filename}`)
  }

  await writeFile(outputPath, encoded)

  const sourceSize = (await stat(sourcePath)).size
  const savedPercent = Math.round((1 - encoded.length / sourceSize) * 100)
  console.log(`${filename}: ${sourceSize} -> ${encoded.length} bytes (${savedPercent}% smaller)`)
}
