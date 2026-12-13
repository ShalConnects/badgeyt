import fs from 'fs'
import os from 'os'
import path from 'path'

/**
 * Sharp (librsvg) ignores @font-face embedded in SVG and only sees system fonts.
 * Point fontconfig at /public/fonts so exports use the same faces as the preview.
 * Import this BEFORE `sharp` (side-effect module, server only).
 */
const dir = path.join(process.cwd(), 'public', 'fonts')

if (!process.env.BADGE_FONTCONFIG_READY && fs.existsSync(dir)) {
  try {
    const cache = path.join(os.tmpdir(), 'badge-fontconfig-cache')
    fs.mkdirSync(cache, { recursive: true })
    const conf = path.join(os.tmpdir(), 'badge-fonts.conf')
    fs.writeFileSync(
      conf,
      `<?xml version="1.0"?><!DOCTYPE fontconfig SYSTEM "fonts.dtd"><fontconfig><include ignore_missing="yes">/etc/fonts/fonts.conf</include><dir>${dir}</dir><cachedir>${cache}</cachedir></fontconfig>`
    )
    process.env.FONTCONFIG_FILE = conf
    process.env.BADGE_FONTCONFIG_READY = '1'
  } catch (e) {
    console.log('[badge-fonts]', 'fontconfig-setup-failed', e.message)
  }
}
