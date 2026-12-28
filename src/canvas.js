const { sin, cos, PI } = Math
function draw(c, t, mode, mini) {
  const g = c.getContext('2d'),
    W = c.width,
    H = c.height
  g.clearRect(0, 0, W, H)
  g.save()
  g.scale(W / 750, H / 478)
  const color = lang === HEBREW ? '165,197,255' : '255,255,255'
  g.globalCompositeOperation = 'lighter'
  if (mode < 2) {
    for (let j = 0; j < 3; j++) {
      for (let i = -22; i <= 22; i++) {
        let u = i / 22,
          a = t * 0.45 + j * 2.7
        g.beginPath()
        for (let x = -5; x <= 760; x += 6) {
          let v = x / 750,
            y =
              239 +
              sin(v * 4.3 + a) * (j === 2 ? 176 : 114) +
              u * 65 * sin(v * 6 + a * 0.7) +
              u * u * 42 * cos(v * 5 + t * 0.4) +
              22 * cos(t + v * 6)
          if (mode)
            y =
              290 +
              150 * Math.tanh((v - 0.63 + 0.1 * sin(a)) * 10) +
              65 * cos(v * 5 + a) +
              u * 85 +
              70 * j -
              120
          g.lineTo(x, y)
        }
        g.strokeStyle =
          'rgba(' + color + ',' + (0.008 + 0.065 * Math.exp(-Math.abs(i) * 0.35)) + ')'
        g.lineWidth = mode ? 10 : 4
        g.stroke()
      }
    }
  } else {
    for (let x = 0; x < 750; x += 4)
      for (let y = 0; y < 478; y += 4) {
        let d =
          mode === 2
            ? (y - 235 - 105 * sin(x * 0.009 + t)) / 65
            : sin(Math.hypot(x - 375, y - 239) * 0.023 - t) + cos(x * 0.008 + t)
        let r = 1.6 * Math.exp(-d * d)
        if (r > 0.09) {
          g.fillStyle = 'rgba(' + color + ',.6)'
          g.fillRect(x, y, r * 1.6, r * 1.6)
        }
      }
  }
  g.restore()
  if (!mini) {
    let fade = g.createRadialGradient(W * 0.5, H * 0.53, 40, W * 0.5, H * 0.53, W * 0.5)
    fade.addColorStop(0, '#090909fc')
    fade.addColorStop(0.38, '#090909e8')
    fade.addColorStop(1, '#09090911')
    if (page >= PAGE.OVERVIEW) {
      fade = g.createLinearGradient(0, 0, W, 0)
      fade.addColorStop(0, '#090909')
      fade.addColorStop(0.48, '#090909f8')
      fade.addColorStop(1, '#09090944')
    }
    g.fillStyle = fade
    g.fillRect(0, 0, W, H)
  }
}
function orb(c, t, elapsed) {
  let g = c.getContext('2d')
  g.save()
  g.scale(960 / 520, 550 / 440)
  let r = page === PAGE.CHECKING ? 99 : 46 + 53 * Math.exp(-elapsed / 145)
  g.translate(260, 57 + r * 0.91)
  let glow = g.createRadialGradient(0, 0, 0, 0, 0, 240)
  glow.addColorStop(0, '#303030')
  glow.addColorStop(1, '#090909')
  g.fillStyle = glow
  g.fillRect(-270, -175, 540, 600)
  g.rotate(t * 0.5)
  g.beginPath()
  g.arc(0, 0, r, 0, PI * 2)
  g.strokeStyle = '#fffb'
  g.shadowColor = 'white'
  g.shadowBlur = 14
  g.lineWidth = 1.6
  g.stroke()
  g.clip()
  g.shadowBlur = 0
  for (let i = 0; i < 100; i++) {
    let u = i * 0.024 + t * 0.4
    g.beginPath()
    g.moveTo(-r, r * sin(u))
    g.bezierCurveTo(r * cos(u * 3), -r * 1.9, r * sin(u * 4), r * 1.8, r, r * cos(u))
    g.strokeStyle = '#ffffff0b'
    g.stroke()
  }
  g.restore()
}
let last = -100,
  nextFrame = 0,
  paused = false
let frameTime = 1000 / 144
const meter = document.createElement('output')
meter.id = 'fps'
meter.hidden = true
box.append(meter)
let frames = 0,
  sampleStart = 0
window.addEventListener('keydown', (event) => {
  if (event.key !== 'F3' || event.repeat) return
  event.preventDefault()
  meter.hidden = !meter.hidden
  meter.textContent = '… FPS'
  frames = 0
  sampleStart = performance.now()
})
window.addEventListener('2klxra-pause', () => (paused = true))
function resumeAnimation() {
  paused = false
  nextFrame = 0
}
window.addEventListener('2klxra-resume', resumeAnimation)
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) resumeAnimation()
})
const previewCache = new Map()
const backdrop = $('canvas')
function paint(now) {
  const elapsed = Math.max(0, now - start)
  const mode =
    turkishFilm || (page === PAGE.LOGIN && selection === TURKISH_THEME)
      ? -2
      : page >= PAGE.OVERVIEW
        ? bg
        : page === PAGE.LOGIN && lang !== HEBREW
          ? -1
          : null
  const accelerated = backgroundGL?.(mode, elapsed / 1000)
  backdrop.style.display = accelerated ? 'none' : 'block'
  if (accelerated) return
  if (mode === -2) return turkishFallback(backdrop, (elapsed / 1000) * prefs.speed)
  if (page === PAGE.CHECKING || page === PAGE.USERNAME) {
    orb(backdrop, now / 1000, elapsed)
    if (page === PAGE.CHECKING) {
      const value = '◔　' + Math.min(100, Math.floor(elapsed / 55)) + '%'
      if ($('#percent').textContent !== value) $('#percent').textContent = value
      if (elapsed > 5600) go(PAGE.USERNAME)
    }
  } else if (page === PAGE.LOGIN)
    (lang === HEBREW ? flag : plasma)(backdrop, (elapsed / 1000) * prefs.speed)
  else draw(backdrop, now / 1000, bg, false)
}
function animate(now) {
  requestAnimationFrame(animate)
  if (paused || (document.getElementById('cinema') && !turkishFilm) || document.hidden) return
  if (last >= 0 && now + 0.75 < nextFrame) return
  if (last < 0 || now - nextFrame > frameTime) {
    nextFrame = now
    if (now - sampleStart > 1100) {
      frames = 0
      sampleStart = now
    }
  }
  nextFrame += frameTime
  last = now
  paint(now)
  if (!meter.hidden) {
    ++frames
    if (now - sampleStart >= 800) {
      meter.textContent = Math.round((frames * 1000) / (now - sampleStart)) + ' FPS'
      frames = 0
      sampleStart = now
    }
  }
}
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    box.hidden = false
    if (page === PAGE.LOGIN) $('aside').hidden = true
    else go(page > PAGE.OVERVIEW ? PAGE.OVERVIEW : PAGE.LOGIN)
  }
})
document.addEventListener('click', (e) => {
  if ($('aside') && !e.target.closest('footer')) $('aside').hidden = true
})
