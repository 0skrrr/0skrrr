// Builds the profile README: every block is an SVG card in the OSKAR. design, in the light (cream) theme.
// Edit profile.config.json, then run: node build.mjs
import { readFileSync, writeFileSync, mkdirSync, rmSync, existsSync } from 'node:fs'
import { createHash } from 'node:crypto'

const config = JSON.parse(readFileSync('profile.config.json', 'utf8'))
const WIDTH = 840
const THEMES = {
  light: { ground: '#ebe3d0', ink: '#130918', rule: 'rgba(19,9,24,0.22)' },
}
const ACCENT = '#b84a39'
const FONT_FILES = ['fonts/urbanist-latin.woff2', 'fonts/urbanist-latin-ext.woff2']
const fontFaces = FONT_FILES.map((file) => `@font-face{font-family:U;font-weight:100 900;src:url(data:font/woff2;base64,${readFileSync(file).toString('base64')}) format('woff2')}`).join('')

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const textWidth = (text, size, tracking = 0) => [...text].reduce((w, ch) => w + (/[A-Z0-9]/.test(ch) ? 0.66 : /[ il.,·|]/.test(ch) ? 0.28 : 0.54) * size + tracking * size, 0)

function svg(width, height, theme, body, title) {
  const t = THEMES[theme]
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${esc(title)}">
<style>${fontFaces}text{font-family:U,Urbanist,system-ui,sans-serif;fill:${t.ink}}.ink{fill:${t.ink}}.ground{fill:${t.ground}}.accent{fill:${ACCENT}}.rule{stroke:${t.rule}}.line{stroke:${t.ink}}.on-ink{fill:${t.ground}}.cap{font-size:11px;font-weight:700;letter-spacing:2.4px}</style>
<rect width="100%" height="100%" class="ground"/>
${body(t)}
</svg>`
}

const cards = []
const card = (id, height, title, href, body, width = WIDTH) => cards.push({ id, height, title, href, body, width })

const NAME_X = 40, NAME_SIZE = 118, NAME_W = 430, SLAB = 420
card('header', 300, `OSKAR. — ${config.role} ${config.statement}`, config.site, () => `
<defs><clipPath id="slab"><rect width="${SLAB}" height="300"/></clipPath><clipPath id="off"><rect x="${SLAB}" width="${WIDTH - SLAB}" height="300"/></clipPath></defs>
<rect width="${SLAB}" height="300" class="ink"/>
<text x="${NAME_X}" y="190" font-size="${NAME_SIZE}" font-weight="700" textLength="${NAME_W}" lengthAdjust="spacing" class="on-ink" clip-path="url(#slab)">OSKAR</text>
<text x="${NAME_X}" y="190" font-size="${NAME_SIZE}" font-weight="700" textLength="${NAME_W}" lengthAdjust="spacing" clip-path="url(#off)">OSKAR</text>
<circle cx="${NAME_X + NAME_W + 12}" cy="182" r="8" class="accent"/>
<text x="${SLAB + 92}" y="214" class="cap">${esc(config.role.toUpperCase())}</text>
<text x="${SLAB + 92}" y="242" font-size="19" font-weight="500">${esc(config.statement)}</text>
<circle cx="${SLAB + 96}" cy="262" r="4" class="accent"/><text x="${SLAB + 108}" y="266" class="cap">OSKRRR.DEV</text>`)

card('intro', 170, `Hi, I'm ${config.name} (${config.nickname}). ${config.intro.join(' ')}`, null, () => `
<text x="40" y="44" class="cap">HI, I'M</text>
<text x="40" y="84" font-size="30" font-weight="700" letter-spacing="1.5">${esc(config.name)}<tspan class="accent" dx="2">.</tspan><tspan font-size="16" font-weight="500" dx="12" opacity="0.7">aka ${esc(config.nickname)}</tspan></text>
${config.intro.map((line, i) => `<text x="40" y="${116 + i * 22}" font-size="15.5">${esc(line)}</text>`).join('')}`)

const LINK_W = WIDTH / 3
for (const [i, link] of config.links.entries()) {
  const x = i === 0 ? 40 : 6, w = LINK_W - (i === 1 ? 12 : 46)
  card(`link-${link.id}`, 76, `${link.kicker}: ${link.label}`, link.href, () => `
<rect x="${x}" y="10.5" width="${w}" height="56" fill="none" class="line" stroke-width="1"/>
<text x="${x + 16}" y="33" class="cap" opacity="0.6">${esc(link.kicker.toUpperCase())}</text>
<text x="${x + 16}" y="55" font-size="17" font-weight="700">${esc(link.label)}<tspan dx="6" class="accent">↗</tspan></text>`, LINK_W)
}

const band = (no, label) => card(`band-${no}`, 64, `${no} ${label}`, null, () => `
<rect x="0" y="12" width="${WIDTH}" height="52" class="ink"/>
<text x="40" y="45" font-size="13" font-weight="700" class="accent">${no}</text>
<text x="74" y="45" font-size="15" font-weight="700" letter-spacing="5" class="on-ink">${esc(label.toUpperCase())}</text>`)

band('01', 'Selected work')
for (const [i, p] of config.projects.entries()) {
  card(`project-${p.id}`, 118, `${p.title} — ${p.lines.join(' ')}`, p.href, (t) => `
<line x1="40" x2="${WIDTH - 40}" y1="117.5" y2="117.5" class="line" stroke-width="1"/>
<text x="40" y="46" font-size="18" font-weight="700" class="accent">0${i + 1}</text>
<text x="84" y="48" font-size="30" font-weight="600" letter-spacing="0.5">${esc(p.title)}</text>
<text x="${WIDTH - 40}" y="44" class="cap" text-anchor="end" opacity="0.7">${esc(p.meta.toUpperCase())} <tspan class="accent">→</tspan></text>
${p.lines.map((line, j) => `<text x="84" y="${76 + j * 21}" font-size="14.5" opacity="0.85">${esc(line)}</text>`).join('')}`)
}

for (const [i, m] of config.more.entries()) {
  const left = i % 2 === 0
  card(`more-${m.id}`, 74, `${m.title} — ${m.line}`, m.href, () => `
<rect x="${left ? 40 : 6}" y="10.5" width="${WIDTH / 2 - 46}" height="54" fill="none" class="line" stroke-width="1"/>
<text x="${left ? 56 : 22}" y="33" font-size="16" font-weight="700">${esc(m.title)}</text>
<text x="${left ? 56 : 22}" y="52" font-size="12.5" opacity="0.75">${esc(m.line)}</text>`, WIDTH / 2)
}

band('02', 'Toolbox')
const toolRows = Math.ceil((config.tools.daily.length + config.tools.also.length) / 3)
const tools = [...config.tools.daily.map((name) => ({ name, core: true })), ...config.tools.also.map((name) => ({ name, core: false }))]
const COL_W = (WIDTH - 80 - 40) / 3
card('tools', 44 + toolRows * 30 + 34, `Daily drivers: ${config.tools.daily.join(', ')}. Also: ${config.tools.also.join(', ')}.`, null, () => `
${tools.map((tool, i) => {
  const col = Math.floor(i / toolRows), row = i % toolRows
  const x = 40 + col * (COL_W + 20), y = 40 + row * 30
  return `<line x1="${x}" x2="${x + COL_W}" y1="${y + 9}" y2="${y + 9}" class="rule" stroke-width="1"/><text x="${x}" y="${y}" font-size="14.5" font-weight="${tool.core ? 700 : 500}">${esc(tool.name)}</text>${tool.core ? `<circle cx="${x + COL_W - 4}" cy="${y - 5}" r="3.5" class="accent"/>` : ''}`
}).join('')}
<circle cx="44" cy="${40 + toolRows * 30 + 6}" r="3.5" class="accent"/><text x="54" y="${40 + toolRows * 30 + 10}" class="cap" opacity="0.75">DAILY DRIVERS</text>`)

band('03', 'Skills')
let skillX = 40, skillY = 28
const skillBoxes = config.skills.map((skill) => {
  const w = textWidth(skill, 17) + 28
  if (skillX + w > WIDTH - 40) { skillX = 40; skillY += 50 }
  const box = { skill, x: skillX, y: skillY, w }
  skillX += w + 10
  return box
})
card('skills', skillY + 66, `Skills: ${config.skills.join(', ')}`, null, () => skillBoxes.map(({ skill, x, y, w }) => `
<rect x="${x}" y="${y}" width="${w}" height="38" class="ground line" stroke-width="1"/>
<text x="${x + 14}" y="${y + 25}" font-size="17" font-weight="600" textLength="${w - 28}" lengthAdjust="spacingAndGlyphs">${esc(skill)}</text>`).join(''))

// Education: the portfolio's panel. An ink card (accent top rule) with the schools, and the friends
// orbiting it as chips on hand-placed slots, each tied to the card by a thin line.
band('04', 'Education')
const edu = config.education
const EH = 800, CX = WIDTH / 2, CY = EH / 2, CARD_W = 340, CARD_H = 64 + 34 + edu.schools.length * 52 + 44
// Friends sit evenly round an ellipse, alternating near and far (the portfolio's loose orbit) so neighbours never overlap.
const initials = (n) => n.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase()
// Friend photos: downloaded once into avatars/ (committed, so later builds work offline), then embedded as
// data URIs, since an SVG shown as a GitHub image can't load pictures from other sites. Delete a file to refetch.
mkdirSync('avatars', { recursive: true })
const avatarFile = (f) => `avatars/${f.name.normalize('NFD').replace(/\p{M}/gu, '').replace(/[^\w]+/g, '-').toLowerCase()}.img`
for (const f of edu.friends) {
  if (!f.avatar || existsSync(avatarFile(f))) continue
  const res = await fetch(f.avatar)
  if (res.ok) writeFileSync(avatarFile(f), Buffer.from(await res.arrayBuffer()))
  else console.warn(`No photo for ${f.name} (${res.status}); using initials`)
}
const avatarUri = (f) => {
  if (!existsSync(avatarFile(f))) return null
  const bytes = readFileSync(avatarFile(f))
  const type = bytes[0] === 0x89 ? 'image/png' : bytes.subarray(8, 12).toString() === 'WEBP' ? 'image/webp' : 'image/jpeg'
  return `data:${type};base64,${bytes.toString('base64')}`
}
const chips = []
edu.friends.forEach((f, i) => {
  const angle = (i / edu.friends.length) * Math.PI * 2 - Math.PI / 2, reach = i % 2 ? 0.74 : 1
  const w = 36 + 14 + Math.max(textWidth(f.name, 13.5), f.role ? textWidth(f.role, 11.5) : 0, textWidth('FRIEND', 9, 0.16)) + 30
  // Walk along the spoke (outward, then inward if the edge is hit) until the chip clears the card and earlier chips.
  const clash = (x, y) => (Math.abs(x - CX) < CARD_W / 2 + w / 2 + 18 && Math.abs(y - CY) < CARD_H / 2 + 26 + 18)
    || chips.some((c) => Math.abs(x - c.x) < (w + c.w) / 2 + 10 && Math.abs(y - c.y) < 52 + 10)
  const at = (k) => [Math.min(Math.max(CX + Math.cos(angle) * 340 * k, 16 + w / 2), WIDTH - 16 - w / 2), Math.min(Math.max(CY + Math.sin(angle) * 350 * k, 34), EH - 34)]
  const tries = [...Array(40)].flatMap((_, n) => [reach + n * 0.02, reach - n * 0.02]).filter((k) => k > 0.4 && k < 1.5)
  const [x, y] = at(tries.find((k) => !clash(...at(k))) ?? reach)
  chips.push({ ...f, x, y, w })
})
card('education', EH, `${edu.kicker}: ${edu.schools.map((s) => `${s.school} (${s.field}, ${s.years})`).join(', ')}. ${edu.caption} ${edu.friends.map((f) => f.name).join(', ')}.`, config.site, () => `
<defs><filter id="gray" color-interpolation-filters="sRGB"><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncR type="linear" slope="1.1" intercept="-0.05"/><feFuncG type="linear" slope="1.1" intercept="-0.05"/><feFuncB type="linear" slope="1.1" intercept="-0.05"/></feComponentTransfer></filter></defs>
${chips.map((c) => `<line x1="${CX}" y1="${CY}" x2="${c.x}" y2="${c.y}" class="line" stroke-width="1" opacity="0.35"/>`).join('')}
<g transform="translate(${CX - CARD_W / 2} ${CY - CARD_H / 2})">
<rect width="${CARD_W}" height="${CARD_H}" class="ink"/><rect width="${CARD_W}" height="4" class="accent"/>
<text x="${CARD_W / 2}" y="40" class="cap on-ink" text-anchor="middle" opacity="0.7">${esc(edu.kicker.toUpperCase())}</text>
<text x="${CARD_W / 2 + 4}" y="78" font-size="26" font-weight="700" letter-spacing="8" class="on-ink" text-anchor="middle">EDUCATION</text>
${edu.schools.map((s, i) => { const y = 106 + i * 52; return `<line x1="28" x2="${CARD_W - 28}" y1="${y}" y2="${y}" stroke="#ebe3d0" stroke-opacity="0.35"/>
<text x="28" y="${y + 22}" font-size="12.5" font-weight="600" letter-spacing="1" class="on-ink">${esc(s.years)}</text>
<text x="132" y="${y + 22}" font-size="15" font-weight="700" class="on-ink">${esc(s.school)}</text>
<text x="132" y="${y + 41}" font-size="13" class="on-ink" opacity="0.7">${esc(s.field)}</text>` }).join('')}
<text x="${CARD_W / 2}" y="${CARD_H - 22}" font-size="12.5" class="on-ink" opacity="0.75" text-anchor="middle">${esc(edu.caption)}</text>
</g>
${chips.map((c) => { const x0 = c.x - c.w / 2, y0 = c.y - 26; return `<g transform="translate(${x0} ${y0})">
<rect x="0.5" y="0.5" width="${c.w}" height="52" class="ground line" stroke-width="1"/>
<rect x="8" y="8" width="36" height="36" class="ink"/><rect x="5" y="5" width="42" height="42" fill="none" class="line" stroke-width="1"/>
${avatarUri(c) ? `<image x="8" y="8" width="36" height="36" preserveAspectRatio="xMidYMid slice" filter="url(#gray)" href="${avatarUri(c)}"/>`
  : `<text x="26" y="31" font-size="12" font-weight="700" letter-spacing="0.6" class="on-ink" text-anchor="middle">${esc(initials(c.name))}</text>`}
<text x="58" y="${c.role ? 18 : 22}" font-size="9" font-weight="700" letter-spacing="1.4" opacity="0.6">FRIEND</text>
<text x="58" y="${c.role ? 33 : 39}" font-size="13.5" font-weight="700">${esc(c.name)}</text>
${c.role ? `<text x="58" y="46" font-size="11.5" opacity="0.65">${esc(c.role)}</text>` : ''}</g>` }).join('')}`)

card('footer', 110, `Full portfolio with case studies at oskrrr.dev`, config.site, () => `
<line x1="40" x2="${WIDTH - 40}" y1="20.5" y2="20.5" class="line" stroke-width="1"/>
<text x="40" y="74" font-size="34" font-weight="700" letter-spacing="1.5">oskrrr.dev<tspan class="accent">.</tspan></text>
<text x="${WIDTH - 40}" y="70" font-size="14" text-anchor="end" opacity="0.75">The full portfolio, with case studies <tspan class="accent">→</tspan></text>`)

rmSync('assets', { recursive: true, force: true })
mkdirSync('assets')
const tags = cards.map((c) => {
  const files = {}
  for (const theme of Object.keys(THEMES)) {
    const content = svg(c.width, c.height, theme, c.body, c.title)
    files[theme] = `assets/${c.id}-${theme}.svg?v=${createHash('sha1').update(content).digest('hex').slice(0, 8)}`
    writeFileSync(`assets/${c.id}-${theme}.svg`, content)
  }
  const picture = `<img align="top" src="${files.light}" width="${+(c.width / WIDTH * 100).toFixed(2)}%" alt="${esc(c.title)}">`
  return c.href ? `<a href="${esc(c.href)}">${picture}</a>` : picture
})
writeFileSync('README.md', `<!-- Generated by build.mjs from profile.config.json. Edit the config, then run: node build.mjs -->\n<p>${tags.join('')}</p>\n`)
console.log(`${cards.length} cards, ${cards.length * 2} SVGs`)
