{
  document.body.insertAdjacentHTML(
    'beforeend',
    '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="motion" x="-3%" y="-4%" width="106%" height="108%" color-interpolation-filters="sRGB"><feGaussianBlur id="streak" edgeMode="duplicate" stdDeviation="0 0"/></filter></svg>',
  )
  const blur = $('#streak')
  let x = 0,
    y = 0,
    frame = 0,
    stamp = 0
  function motionFrame(now) {
    const age = Math.max(0, now - stamp)
    if (age >= 104 || $('#cinema') || document.hidden) {
      box.classList.remove('moving')
      frame = x = y = 0
      return
    }
    const strength = Math.min(1, (104 - age) / 76)
    blur.setAttribute('stdDeviation', (strength * x).toFixed(1) + ' ' + (strength * y).toFixed(1))
    box.classList.add('moving')
    frame = requestAnimationFrame(motionFrame)
  }
  addEventListener('2klxra-motion', (event) => {
    if ($('#cinema') || document.hidden) return
    const [dx, dy, dt] = event.detail
    x = 0.42 * x + 0.58 * Math.min(3.8, (Math.abs(dx) * 2.35) / dt)
    y = 0.42 * y + 0.58 * Math.min(3.8, (Math.abs(dy) * 2.35) / dt)
    stamp = performance.now()
    if (!frame) frame = requestAnimationFrame(motionFrame)
  })
}
