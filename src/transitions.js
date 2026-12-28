const pointer = document.createElement('div')
pointer.id = 'pointer'
pointer.textContent = '✡'
pointer.hidden = true
document.body.append(pointer)
let prev = 0
addEventListener('pointermove', (e) => {
  pointer.hidden = lang !== HEBREW || !!e.target.closest?.('.window-controls, #studio')
  if (pointer.hidden || document.getElementById('cinema')) return
  pointer.style.left = e.clientX + 'px'
  pointer.style.top = e.clientY + 'px'
  if (e.timeStamp - prev < 14) return
  prev = e.timeStamp
  const p = pointer.cloneNode(true)
  p.removeAttribute('id')
  p.className = 'particle'
  document.body.append(p)
  p.animate(
    [
      { opacity: 0.85, transform: 'scale(.42)' },
      { opacity: 0, transform: 'translateY(7px) scale(.05) rotate(60deg)' },
    ],
    430,
  ).onfinish = () => p.remove()
})
document.addEventListener('mouseleave', () => (pointer.hidden = true))
let introTimer
function finishIntro() {
  const layer = document.getElementById('cinema')
  if (!layer) return
  clearTimeout(introTimer)
  if (turkishFilm) {
    turkishFilm = false
    box.classList.remove('fabric')
    box.getAnimations().forEach((a) => a.cancel())
  }
  window.desktop?.('return')
  paint(performance.now())
  layer.remove()
  pointer.hidden = true
  box.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 900, easing: 'ease-in-out' })
}
function emblem(id, size) {
  // Six open corners leave true gaps wherever the bands weave.
  const segments = []
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3
    const xy = (x, y) =>
      [50 + x * Math.cos(a) - y * Math.sin(a), 50 + x * Math.sin(a) + y * Math.cos(a)].join(' ')
    segments.push('M' + xy(-23.6, -4.12) + ' L' + xy(0, -45) + ' L' + xy(10.55, -26.73))
  }
  const lines = '<path d="' + segments.join(' ') + '"/>'
  return `
    <svg width="${size}" height="${size}" viewBox="0 0 100 100">
      <defs>
        <linearGradient id="g${id}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="100">
          <stop stop-color="#fff" />
          <stop offset=".36" stop-color="#f8fbff" />
          <stop offset=".7" stop-color="#a8c6f4" />
          <stop offset="1" stop-color="#3d7cce" />
        </linearGradient>
      </defs>
      <g stroke="url(#g${id})" stroke-width="4.15" fill="none">${lines}</g>
    </svg>
  `
}
function seal() {
  const circles = [91, 94, 76, 73].map((r) => '<circle cx="100" cy="100" r="' + r + '"/>').join('')
  const dots = Array.from(
    { length: 5 },
    (_, i) => '<circle cx="100" cy="35" r="3.5" transform="rotate(' + i * 72 + ' 100 100)"/>',
  ).join('')
  return `
    <svg
      width="25.6vh"
      height="25.6vh"
      viewBox="0 0 200 200"
      style="filter:drop-shadow(0 0 3px #f22416)"
    >
      <defs><path id="ring" d="M100 17 A83 83 0 1 1 99.99 17" /></defs>
      <g fill="none" stroke="#e02e20" stroke-width="1.1">
        ${circles}${dots}
        <path stroke-width="3.1" d="M100 168L60 45L165 121H35L140 45Z" />
        <circle cx="100" cy="100" r="14" />
      </g>
      <g fill="#fa392b" text-anchor="middle" font-family="Georgia">
        <text font-size="12" letter-spacing="4">
          <textPath href="#ring" textLength="508" lengthAdjust="spacing" startOffset="50%">
            2klxra · 2klxra · 2klxra · 2klxra ·
          </textPath>
        </text>
        <text x="100" y="108" font-size="23" font-weight="bold">R</text>
      </g>
    </svg>
  `
}
// Shift only the narrow horizontal slices at the two glitch beats.
function tear(el, id, delay) {
  const src = el.querySelector('g')
  src.id = 'band' + id
  el.querySelector('defs').append(src)
  const rows = [0, 12, 16, 24, 28, 31, 42, 45, 57, 62, 69, 75, 79, 85, 92, 100]
  const parts = []
  const uncut = src.cloneNode(true)
  uncut.removeAttribute('id')
  el.append(uncut)
  for (let i = 0; i < rows.length - 1; i++) {
    const scale = el.viewBox.baseVal.height / 100,
      y = rows[i] * scale,
      height = (rows[i + 1] - rows[i]) * scale
    const clip = 'slice' + id + '-' + i
    el.insertAdjacentHTML(
      'beforeend',
      '<clipPath id="' +
        clip +
        '"><rect x="0" y="' +
        y +
        '" width="120" height="' +
        height +
        '"/></clipPath><g clip-path="url(#' +
        clip +
        ')"><use href="#' +
        src.id +
        '"/></g>',
    )
    parts.push(el.lastElementChild.firstElementChild)
  }
  function shift(amount) {
    if (!el.isConnected) return
    uncut.style.display = amount ? 'none' : ''
    parts.forEach((part, i) => {
      part.style.display = amount ? '' : 'none'
      if (amount) part.setAttribute('x', (amount * Math.sin(9 * i + 3 * amount + id)).toFixed(2))
    })
  }
  shift(5)
  for (const [ms, amount] of [
    [delay + 85, -3],
    [delay + 145, 4],
    [delay + 202, 1],
    [delay + 255, 0],
    [1590, 1.3],
    [1650, -2.8],
    [1720, 1],
    [1810, 0],
  ]) {
    setTimeout(() => shift(amount), ms)
  }
}
function intro() {
  playIntroSound()
  if (selection === TURKISH_THEME) return trIntro()
  if (document.getElementById('cinema')) return
  const layer = document.createElement('div')
  layer.id = 'cinema'
  document.body.append(layer)
  window.desktop?.('intro')

  const stars = [
    [13.5, 14, 14],
    [41, 17, 11.5],
    [75.5, 16, 18],
    [13.2, 41, 33],
    [86, 51, 31],
    [25, 83, 20],
    [62, 84, 15],
    [85, 89, 13],
  ]
  layer.innerHTML =
    stars.map(([x, y, h], i) => emblem(i, h + 'vh')).join('') + emblem(8, '37vh') + seal()
  layer.style.visibility = 'hidden'
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      if (!layer.isConnected) return
      layer.style.visibility = 'visible'
      stars.forEach(([x, y], i) => {
        const el = layer.children[i]
        el.style.left = x + '%'
        el.style.top = y + '%'
        const delay = [210, 340, 80, 0, 35, 270, 365, 310][i]
        const dx = [8, 0, -12, -23, -10, 11, -8, 6][i]
        const dy = [6, -12, 10, -22, -9, 4, -8, 6][i]
        const duration = 2590 - delay + (i % 3) * 36
        tear(el, i, delay)
        el.animate(
          [
            { opacity: 0 },
            { opacity: 1, offset: 0.06 },
            { opacity: 1, offset: 0.66 },
            { opacity: 0 },
          ],
          { delay, duration, fill: 'both' },
        )
        el.animate(
          [{ transform: 'translate(0,0)' }, { transform: 'translate(' + dx + 'px,' + dy + 'px)' }],
          { delay, duration, fill: 'both' },
        )
      })
      const center = layer.children[8],
        ring = layer.children[9]
      ring.querySelector('text').setAttribute('textLength', '506')
      center.animate(
        [
          { opacity: 0 },
          { opacity: 1, offset: 0.16 },
          { opacity: 1, offset: 0.88 },
          { opacity: 0 },
        ],
        { delay: 1880, duration: 4560, fill: 'both' },
      )
      center.animate(
        [
          { transform: 'rotate(-10deg)' },
          { transform: 'rotate(360deg)', offset: 0.91 },
          { transform: 'rotate(360deg)' },
        ],
        { delay: 1880, duration: 4560, fill: 'both' },
      )
      ring.animate(
        [{ opacity: 0 }, { opacity: 1, offset: 0.1 }, { opacity: 1, offset: 0.86 }, { opacity: 0 }],
        { delay: 6510, duration: 5040, fill: 'both' },
      )
      ring.animate([{ transform: 'rotate(-720deg)' }, { transform: 'rotate(0deg)' }], {
        delay: 6510,
        duration: 4720,
        fill: 'both',
      })
      introTimer = setTimeout(finishIntro, 11520)
    }),
  )
}
addEventListener(
  'keydown',
  (e) => {
    if (e.key === 'Escape' && document.getElementById('cinema')) {
      e.stopImmediatePropagation()
      finishIntro()
    }
  },
  true,
)
function moon(id, size) {
  return `
    <svg width="${size}" height="${size}" viewBox="0 0 120 120">
      <defs>
        <linearGradient id="m${id}" x2="0" y2="1">
          <stop stop-color="#fff" />
          <stop offset=".45" stop-color="#fff0ef" />
          <stop offset="1" stop-color="#ff3646" />
        </linearGradient>
      </defs>
      <g fill="url(#m${id})">
        <path d="M81 22 A47 47 0 1 0 81 98 A40 40 0 1 1 81 22Z" />
        <path d="M69 60L86 54L86 36L97 50L114 45L104 60L114 75L97 70L86 84L86 66Z" />
      </g>
    </svg>
  `
}
function trIntro() {
  if ($('#cinema')) return
  const layer = document.createElement('div')
  layer.id = 'cinema'
  layer.className = 'turkey'
  document.body.append(layer)
  window.desktop?.('intro')
  const points = [
    [14, 14, 13],
    [41, 16, 11],
    [76, 16, 17],
    [14, 42, 32],
    [85, 50, 31],
    [25, 83, 19],
    [61, 83, 15],
    [85, 88, 13],
  ]
  layer.innerHTML = points.map((p, i) => moon(i, p[2] + 'vh')).join('') + moon(8, '37vh')
  layer.style.visibility = 'hidden'
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      if (!layer.isConnected) return
      layer.style.visibility = 'visible'
      points.forEach(([x, y], i) => {
        const el = layer.children[i],
          delay = [200, 330, 75, 0, 40, 260, 360, 310][i]
        el.style.left = x + '%'
        el.style.top = y + '%'
        tear(el, i, delay)
        el.animate(
          [
            { opacity: 0, transform: 'translateY(14px)' },
            { opacity: 1, offset: 0.09 },
            { opacity: 1, offset: 0.71 },
            { opacity: 0, transform: 'translateY(-17px)' },
          ],
          { delay, duration: 2550 - delay, fill: 'both' },
        )
      })
      layer.lastElementChild.animate(
        [
          { opacity: 0, transform: 'scale(.55) rotate(-28deg)' },
          { opacity: 1, transform: 'scale(1) rotate(0deg)', offset: 0.32 },
          { opacity: 1, offset: 0.77 },
          { opacity: 0, transform: 'scale(1.09)' },
        ],
        { delay: 1870, duration: 2700, fill: 'both' },
      )
      introTimer = setTimeout(() => {
        turkishFilm = true
        box.classList.add('fabric')
        paint(performance.now())
        box.animate(
          [
            { opacity: 0, transform: 'scale(.86)' },
            { opacity: 1, transform: 'none', offset: 0.3 },
            { opacity: 1, offset: 0.85 },
            { opacity: 0 },
          ],
          { duration: 3400, fill: 'none' },
        )
        playIntroSound()
        introTimer = setTimeout(finishIntro, 3390)
      }, 4320)
    }),
  )
}
