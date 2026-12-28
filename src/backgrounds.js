function flag(c, t) {
  const g = c.getContext('2d')
  g.save()
  g.scale(c.width / 750, c.height / 478)
  const shift = 54 * sin(t * 1.35)
  const grad = g.createLinearGradient(-60 + shift, 0, 810 + shift, 0)
  ;['#e3e7f0', '#fafbff', '#e1e5ef', '#f6f9ff', '#e4e8f2'].forEach((v, i) =>
    grad.addColorStop(i / 4, v),
  )
  g.fillStyle = grad
  g.fillRect(0, 0, 750, 478)
  const blue = g.createLinearGradient(-60 + shift, 0, 810 + shift, 0)
  ;['#0741af', '#0b3996', '#082260', '#07399d', '#0b3b9b'].forEach((v, i) =>
    blue.addColorStop(i / 4, v),
  )
  for (const y of [43, 358]) {
    g.beginPath()
    const wave = (x) => y + 5.4 * Math.sin(x * 0.009 + t * 1.65) + 1.4 * Math.sin(x * 0.016 - t)
    for (let x = 0; x <= 750; x += 3) g.lineTo(x, wave(x))
    for (let x = 750; x >= 0; x -= 3) g.lineTo(x, wave(x) + 75)
    g.fillStyle = blue
    g.fill()
  }
  g.fillStyle = '#1750a524'
  for (let i = 1; i <= 29; i++) {
    g.font = 8 + (i % 8) + 'px Arial'
    g.fillText('✡', (i * 167 + 12 * Math.sin(t + i)) % 750, (i * 73 + 11 * t) % 490)
  }
  g.restore()
}

// Sample the individual light bands in screen space. A Gaussian lookup table
// gives the ribbons continuous falloff even where they narrow to one pixel.
const falloff = Float32Array.from({ length: 1025 }, (_, i) => Math.exp(-0.5 * (i / 256) ** 2))
const field = new Float32Array(750 * 478)
const surface = document.createElement('canvas')
surface.width = 750
surface.height = 478
const ctx = surface.getContext('2d', { alpha: false })
const pixels = ctx.createImageData(750, 478)
const rgba = new Uint32Array(pixels.data.buffer)
function band(x, y, width, power) {
  const factor = 256 / width,
    lo = Math.max(0, Math.ceil(y - 4 * width)),
    hi = Math.min(477, Math.floor(y + 4 * width))
  for (let i = lo, idx = lo * 750 + x; i <= hi; i++, idx += 750)
    field[idx] += power * falloff[Math.abs((i - y) * factor) | 0]
}
function plasma(c, t) {
  field.fill(0)
  const lift = 12 * sin(0.72 * t - 0.75),
    sway = 9 * sin(t * 0.58)
  for (let side = 0; side < 2; side++) {
    const phase = t * 0.92 + side * 0.48
    const focus = 84 + 16 * sin(phase - 1.6),
      height = 319 + 24 * cos(phase + 0.32)
    for (let x = 0; x < 750; x++) {
      const col = side ? 749 - x : x
      const dx = x - 420 - sway
      const arc = 70 + lift + dx * dx * (0.00163 - 0.00000077 * dx)
      const y = side ? 477 - arc : arc
      const energy = 0.83 - 0.22 * Math.exp(-((x - 385) ** 2) / 24500)
      band(col, y, 2.1, 21 * energy)
      band(col, y, 6, 9 * energy)
      band(col, y + 5, 16, 6 * energy)
      if (x > 350) continue
      const fade = Math.exp(-((x / 168) ** 2))
      const mid =
        134 + 14 * sin(t * 0.91 + side * 0.4) + x * (0.56 + 0.08 * cos(t)) - 0.00085 * x * x
      const core = side ? 477 - mid : mid
      band(col, core, 4.7, 44 * fade)
      band(col, core, 12, 25 * fade)
      band(col, core, 38, 19 * fade)
      const d = x - focus
      const a = d < 0 ? 0.0104 : 0.0036
      const fold = height + d * 0.29 - a * d * d
      const center = side ? 477 - fold : fold
      const radius = Math.abs(d)
      const hot = Math.exp((-radius * radius) / (d > 0 ? 3100 : 8500))
      const w = 0.92 + radius * 0.051
      band(col, center, w, 125 * hot)
      band(col, center, w * 3, 30 * hot)
      band(col, center, 9 + radius * 0.3, 12 * hot)
      for (let j = 1; j <= 6; j++) {
        const offset = (side ? -1 : 1) * j * d * (0.14 + 0.055 * sin(phase))
        band(col, center + offset, w + j * 0.8, (7 - j) * 2.1 * hot)
        band(col, center - offset * 0.47, w + j * 0.8, (7 - j) * 0.72 * hot)
      }
    }
  }
  for (let i = 0; i < field.length; i++)
    rgba[i] = 0xff000000 | (Math.min(255, Math.floor(9 + field[i])) * 65793)
  ctx.putImageData(pixels, 0, 0)
  c.getContext('2d').drawImage(surface, 0, 0, c.width, c.height)
}

function turkishFallback(canvas, t) {
  const g = canvas.getContext('2d')
  g.fillStyle = '#d30929'
  g.fillRect(0, 0, canvas.width, canvas.height)
  g.save()
  g.translate(400, 270 + 25 * Math.sin(t * 2))
  g.fillStyle = 'white'
  g.fill(
    new Path2D(
      'M81 22 A47 47 0 1 0 81 98 A40 40 0 1 1 81 22Z M69 60L86 54L86 36L97 50L114 45L104 60L114 75L97 70L86 84L86 66Z',
    ),
  )
  g.restore()
}
