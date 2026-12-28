const defaults = {
  color: '#ffffff',
  brightness: 1,
  speed: 1,
  hz: 144,
  sound: true,
  glass: false,
  volume: 0.24,
}
let prefs = { ...defaults }
try {
  Object.assign(prefs, JSON.parse(save.rev7 || '{}'))
} catch {}
let rgb,
  channel,
  noticeTimer,
  turkishFilm = false
function applyPrefs() {
  rgb = prefs.color.match(/[a-f0-9]{2}/gi).map((n) => parseInt(n, 16) / 255)
  box.classList.toggle('glass', prefs.glass)
  box.style.setProperty('--accent', prefs.color)
  box.style.setProperty(
    '--ink',
    rgb[0] * 0.299 + rgb[1] * 0.587 + rgb[2] * 0.114 > 0.55 ? '#101115' : '#fff',
  )
  frameTime = 1000 / prefs.hz
}
applyPrefs()
function playIntroSound() {
  if (!prefs.sound || !prefs.volume) return
  try {
    channel ??= new AudioContext()
    if (channel.state === 'suspended') channel.resume()
    const o = channel.createOscillator(),
      gain = channel.createGain(),
      t = channel.currentTime
    const [from, to, len] = [125, 660, 0.58]
    o.frequency.setValueAtTime(from, t)
    o.frequency.exponentialRampToValueAtTime(to, t + len)
    gain.gain.setValueAtTime(0, t)
    gain.gain.linearRampToValueAtTime(0.2 * prefs.volume, t + 0.009)
    gain.gain.exponentialRampToValueAtTime(0.0001, t + len)
    o.connect(gain).connect(channel.destination)
    o.start()
    o.stop(t + len + 0.01)
  } catch {}
}

function notifyUI(message, type = 'ok') {
  clearTimeout(noticeTimer)
  $('#toast')?.remove()
  const toast = document.createElement('div')
  toast.id = 'toast'
  toast.setAttribute('role', 'status')
  toast.className = type
  toast.textContent = { ok: '✓', error: '!', update: '↑' }[type] + '   ' + message
  box.append(toast)

  noticeTimer = setTimeout(() => toast.remove(), 2700)
}
function avatar(el, photo, name) {
  el.replaceChildren()
  if (photo) {
    const img = new Image()
    img.src = photo
    el.append(img)
  } else el.textContent = Array.from(name || 'R')[0].toUpperCase()
}
function decorate() {
  box.classList.toggle('turkish', selection === TURKISH_THEME)
  const group = $('header>div')
  if (!group) return
  const b = document.createElement('button')
  b.className = 'account'
  b.title = labels[lang].personalize + ' · F2'
  b.onclick = openStudio
  b.setAttribute('aria-label', b.title)
  if (save.portrait || user || save.localName) {
    b.classList.add('has-profile')
    avatar(b, save.portrait, user || save.localName)
  } else b.innerHTML = settingsIcon
  group.prepend(b)
  if (page === PAGE.LOGIN && selection === TURKISH_THEME) $('section').classList.add('red')
}
function openStudio() {
  if ($('#studio') || $('#cinema') || page === PAGE.CHECKING) return
  const text = labels[lang],
    old = { ...prefs }
  let photo = save.portrait || ''
  const card = document.createElement('div')
  card.id = 'studio'
  card.setAttribute('role', 'dialog')
  card.setAttribute('aria-modal', 'true')
  card.setAttribute('aria-label', text.personalize)
  const palette = ['#ffffff', '#91a4ff', '#42c4da', '#38c994', '#ffb352', '#fc647d', '#bc87ff']
  const waves = Array.from(
    { length: 14 },
    (_, i) =>
      `<path d="M-10 ${53 + i * 3} Q40 ${-12 + i * 2} 110 ${45 + i * 2} T245 ${9 + i * 4}"/>`,
  ).join('')
  card.innerHTML = `
    <div class="sheet">
      <div class="bar">
        <svg
          width="21"
          height="21"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.7"
          stroke-linecap="round"
        >
          <path d="M3 7h5m5 0h8M3 17h10m5 0h3" />
          <circle cx="10.5" cy="7" r="2.5" />
          <circle cx="15.5" cy="17" r="2.5" />
        </svg>
        <strong>${text.personalize}</strong>
        <button id="dismiss" title="${text.close}" aria-label="${text.close}">${closeIcon}</button>
      </div>
      <div class="columns">
        <div class="profile">
          <div class="cover">
            <svg viewBox="0 0 224 80" fill="none" stroke="#ffffff66">${waves}</svg>
            <b>${text.profile}</b>
          </div>
          <div id="portrait"></div>
          <div class="photoActions">
            <button id="pick">${text.choosePhoto}</button>
            <button id="remove" title="${text.remove}">×</button>
          </div>
          <input type="file" id="picture" accept="image/png,image/jpeg,image/webp" hidden />
          <label>
            ${text.displayName}
            <input id="nickname" maxlength="24" dir="auto" placeholder="2klxra" />
          </label>
          <small>
            ${text.membership} · Demo
            <span id="joined"></span>
          </small>
        </div>
        <div class="controls">
          <div class="heading">
            <b>${text.theme}</b>
            <span id="hex"></span>
          </div>
          <div class="palette">
            ${palette
              .map(
                (c) =>
                  `<button aria-label="${c}" data-swatch="${c}" style="background:${c}"></button>`,
              )
              .join('')}
            <label class="custom" title="${text.color}">
              ＋
              <input id="color" type="color" aria-label="${text.color}" />
            </label>
          </div>
          ${[
            ['brightness', 40, 160],
            ['speed', 20, 200],
            ['volume', 0, 100],
          ]
            .map(
              ([k, min, max]) => `
                <label>
                  ${text[k]}
                  <input type="range" min="${min}" max="${max}" id="${k}" />
                  <output></output>
                </label>
              `,
            )
            .join('')}
          <div class="toggles">
            <label>
              <input id="glass" type="checkbox" />
              ${text.glass}
            </label>
            <label>
              <input id="sound" type="checkbox" />
              ${text.sound}
            </label>
          </div>
          <div class="rates">
            <b>FPS</b>
            ${[60, 120, 144, 165, 240]
              .map((h) => '<button data-rate="' + h + '">' + h + '</button>')
              .join('')}
          </div>
        </div>
      </div>
      <div class="actions">
        <button id="reset">↺　${text.reset}</button>
        ${
          selection === TURKISH_THEME || lang === HEBREW
            ? '<button id="replay">▷　' + text.replay + '</button>'
            : ''
        }
        <button id="commit">${text.save}</button>
      </div>
    </div>
  `

  box.append(card)
  ui.inert = true
  const name = $('#nickname'),
    pic = $('#portrait')
  name.value = user || save.localName || ''
  $('#joined').textContent = save.joined || ''
  const show = () => {
    avatar(pic, photo, name.value)
    $('#remove').hidden = !photo
  }
  name.oninput = show
  show()
  $('#pick').onclick = () => $('#picture').click()
  $('#remove').onclick = () => {
    photo = ''
    show()
  }
  $('#picture').onchange = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    try {
      if (file.size > 5242880 || !['image/jpeg', 'image/png', 'image/webp'].includes(file.type))
        throw Error()
      const img = await createImageBitmap(file),
        s = Math.min(img.width, img.height)
      const c = document.createElement('canvas')
      c.width = c.height = 192
      c.getContext('2d').drawImage(
        img,
        (img.width - s) / 2,
        (img.height - s) / 2,
        s,
        s,
        0,
        0,
        192,
        192,
      )
      photo = c.toDataURL('image/webp', 0.9)
      img.close()
      show()
    } catch {
      notifyUI(text.invalidPhoto, 'error')
    }
  }
  function fill() {
    for (const k of ['brightness', 'speed', 'volume']) {
      const input = $('#' + k)
      input.value = Math.round(prefs[k] * 100)
      input.nextElementSibling.value = input.value + '%'
      const update = () => {
        input.nextElementSibling.value = input.value + '%'
        input.style.setProperty(
          '--fill',
          (100 * (input.value - input.min)) / (input.max - input.min) + '%',
        )
      }
      update()
      input.oninput = () => {
        prefs[k] = +input.value / 100
        update()
      }
    }

    $('#volume').disabled = !prefs.sound
    for (const k of ['sound', 'glass']) {
      const el = $('#' + k)
      el.checked = prefs[k]
      el.onchange = () => {
        prefs[k] = el.checked
        $('#volume').disabled = !prefs.sound
        applyPrefs()
      }
    }
    const refreshColor = (c) => {
      prefs.color = c
      $('#color').value = c
      $('#hex').textContent = c.toUpperCase()
      for (const b of card.querySelectorAll('[data-swatch]')) {
        b.setAttribute('aria-pressed', b.dataset.swatch === c)
        b.onclick = () => refreshColor(b.dataset.swatch)
      }
      applyPrefs()
    }
    refreshColor(prefs.color)
    $('#color').oninput = (e) => refreshColor(e.target.value)
    card.querySelectorAll('[data-rate]').forEach((b) => {
      b.classList.toggle('selected', +b.dataset.rate === prefs.hz)
      b.onclick = () => {
        prefs.hz = +b.dataset.rate
        applyPrefs()
        fill()
      }
    })
  }
  fill()
  const close = () => {
    card.remove()
    ui.inert = false
  }
  $('#dismiss').onclick = () => {
    prefs = old
    applyPrefs()
    close()
  }
  $('#reset').onclick = () => {
    prefs = { ...defaults }
    applyPrefs()
    fill()
  }
  function commit(replay) {
    const value = name.value.trim()
    if (user && !value) {
      notifyUI(text.missingName, 'error')
      return
    }
    save.rev7 = JSON.stringify(prefs)
    save.portrait = photo
    save.localName = value
    if (value && !save.joined) save.joined = new Date().toLocaleDateString(codes[lang])
    if (user) {
      user = value
      if (remember) save.username = user
    }
    close()
    render()
    if (replay) intro()
    else notifyUI(text.saved)
  }
  $('#commit').onclick = () => commit(false)
  if ($('#replay')) $('#replay').onclick = () => commit(true)
  card.onclick = (e) => {
    if (e.target === card) $('#dismiss').click()
  }
  $('#dismiss').focus()
}
addEventListener(
  'keydown',
  (e) => {
    if (e.key === 'F2') {
      e.preventDefault()
      if (!e.repeat) openStudio()
    }
    if (e.key === 'Escape' && $('#studio')) {
      e.stopImmediatePropagation()
      $('#dismiss').click()
    }
  },
  true,
)
