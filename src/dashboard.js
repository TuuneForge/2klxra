function setupPanel() {
  if (page === PAGE.OVERVIEW) {
    const name = $('#user')
    name.textContent = user
    name.title = user
    name.dir = 'auto'
    name.style.maxWidth = '525px'
    for (let size = 46; size > 14 && name.scrollWidth > name.clientWidth; ) {
      size = Math.max(14, Math.floor((size * name.clientWidth) / name.scrollWidth))
      name.style.fontSize = size + 'px'
    }
    name.style.textOverflow = 'ellipsis'
  }
  if (page === PAGE.SETTINGS) {
    document.querySelectorAll('.preview canvas').forEach((canvas, i) => {
      canvas.getContext('2d').drawImage(backgroundSample(i), 0, 0)
    })
  }
}
function tabBar(text) {
  const tabs = [text.overview, text.products, text.system, text.settings]
  return `<nav style="--tab:${page}">
    <span class="tab-marker" aria-hidden="true"></span>
    ${tabs.map((label, i) => `<button aria-current="${i === page ? 'page' : 'false'}" onclick="go(${i})">${label}</button>`).join('')}
  </nav>`
}

function mountDashboard() {
  const nav = $('nav')
  nav.addEventListener('keydown', (event) => {
    const offset = { ArrowRight: 1, ArrowLeft: -1 }[event.key]
    if (!offset) return
    event.preventDefault()
    const tabs = nav.querySelectorAll('button')
    const index = (page + offset + tabs.length) % tabs.length
    tabs[index].focus()
    go(index)
  })
  showPanel()
  const locale = lang
  const warm = () => {
    if (lang === locale && page >= PAGE.OVERVIEW) {
      for (let i = 0; i < 4; i++) backgroundSample(i)
    }
  }
  requestIdleCallback(warm)
}

function switchPanel(next) {
  const direction = Math.sign(next - page)
  page = next
  const nav = $('nav')
  nav.style.setProperty('--tab', page)
  nav.querySelectorAll('button').forEach((button, i) => {
    button.setAttribute('aria-current', i === page ? 'page' : 'false')
  })
  showPanel(direction)
}

function showPanel(direction = 0) {
  const panel = $('.panel')
  const view = [overviewView, productsView, systemView, settingsView][page]
  panel.innerHTML = view(words[lang])
  setupPanel()
  if (!direction) return
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  const distance = direction * (reduced ? 12 : 32)
  panel.getAnimations().forEach((animation) => animation.cancel())
  panel.animate(
    [
      { opacity: 0.28, transform: `translate3d(${distance}px,0,0)` },
      { opacity: 1, transform: 'translate3d(0,0,0)' },
    ],
    { duration: reduced ? 190 : 300, easing: 'cubic-bezier(.2,.75,.24,1)' },
  )
}

function backgroundSample(index) {
  const id = (lang === HEBREW ? 'blue' : 'white') + index
  if (!previewCache.has(id)) {
    const image = document.createElement('canvas')
    image.width = 248
    image.height = 108
    draw(image, 1.1, index, true)
    previewCache.set(id, image)
  }
  return previewCache.get(id)
}

const symbols = {
  calendar: 'M4 5h16v16H4z M8 3v4m8-4v4M4 10h16',
  globe: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M2 12h20M12 2Q4 12 12 22Q20 12 12 2',
  chat: 'M4 5h16v12H9l-5 4z M8 10h8m-8 3h5',
  book: 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
  send: 'M2 11 22 3l-6 18-5-6-5 3 2-5z M8 13 22 3',
  arrow: 'M5 12h14m-6-6 6 6-6 6',
  external: 'M6 18 18 6M7 6h11v11',
  monitor: 'M2 4h20v13H2z M12 17v4m-4 0h8',
  layers: 'M2 7l10-5 10 5-10 5z M2 12l10 5 10-5 M2 17l10 5 10-5',
  window: 'M3 4h18v16H3z M3 9h18M7 6.5h.1',
  speed: 'M3 18a10 10 0 1 1 18 0H3z M12 14l5-6 M6 12h1 M12 6v1',
  locale: 'M3 5h12M9 2v3M5 8q2 6 8 8M13 5Q11 15 3 18 M13 21l4-11 4 11m-6-4h4',
  user: 'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21a8 7 0 0 1 16 0',
  check: 'M5 12l4 4 10-10',
}
function icon(name) {
  return `<svg class="line-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${symbols[name]}"/></svg>`
}

function overviewView(text) {
  const date = new Date().toLocaleDateString(codes[lang], {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  })
  const links = [
    [text.website, 'globe'],
    ['Discord', 'chat'],
    [text.docs, 'book'],
    ['Telegram', 'send'],
  ]
  return `
    <div class="hero">${logo(168)}</div>
    <p class="today">${icon('calendar')}${date}</p>
    <div class="greeting">${greeting()},</div>
    <h1 id="user"></h1>
    <button class="white primary-link" onclick="go(PAGE.PRODUCTS)">${text.viewProducts}${icon('arrow')}</button>
    <div class="links"><b>${text.links}</b><div>
      ${links.map(([title, symbol]) => `<button class="card" onclick="demoNotice()">${icon(symbol)}${title}${icon('external')}</button>`).join('')}
    </div></div>`
}

function productsView(text) {
  return `
    <h1>${text.products}</h1>
    <div class="library card">
      <div class="package-art" aria-hidden="true">
        <svg viewBox="0 0 240 200" fill="none" stroke="currentColor" stroke-linejoin="round">
          <ellipse cx="120" cy="151" rx="107" ry="35" opacity=".1"/>
          <ellipse cx="120" cy="151" rx="83" ry="26" opacity=".2"/>
          <path d="M61 89 120 60 179 89 120 119Z" fill="currentColor" fill-opacity=".05"/>
          <path d="M61 89v57l59 30v-57Z" fill="currentColor" fill-opacity=".2"/>
          <path d="M179 89v57l-59 30v-57Z" fill="currentColor" fill-opacity=".06"/>
          <path d="M61 89 39 65 96 37 120 60 143 37 201 65 179 89" opacity=".58"/>
          <path d="M61 89 120 119 98 142 39 112Z M120 119 179 89 201 112 142 142Z" fill="currentColor" fill-opacity=".18"/>
          <path d="M120 12v22M109 23h22M56 29v12M50 35h12M184 17v14M177 24h14" stroke-width="2" stroke-linecap="round"/>
        </svg>
      </div>
      <div><h2>${text.empty}</h2><p>${text.hint}</p>
      <button class="white primary-link" onclick="go(PAGE.OVERVIEW)">${text.overview}${icon('arrow')}</button></div>
    </div>`
}

function systemView(text) {
  const rows = [
    ['monitor', text.display, `${screen.width} × ${screen.height}`],
    ['layers', text.renderer, $('#ribbons')?.style.display === 'block' ? 'WebGL 2' : 'Canvas 2D'],
    ['speed', text.target, prefs.hz + ' FPS'],
    ['window', text.window, '960 × 550'],
    ['locale', text.language, names[selection]],
    ['user', text.profile, labels[lang].membership],
  ]
  return `
    <div class="page-title"><h1>${text.system}</h1>
      <button class="studio-link" onclick="openStudio()">${settingsIcon}${labels[lang].personalize}</button>
    </div>
    <div class="metrics">${rows
      .map(
        ([symbol, title, value]) => `
      <div class="card"><span>${icon(symbol)}${title}</span><strong dir="auto">${value}</strong></div>`,
      )
      .join('')}
    </div>
    <div class="requirements">${icon('monitor')} ${text.requirements} <b>Windows 10 / 11 · x64</b></div>`
}

function selectBackground(index) {
  save.background = bg = index
  document.querySelectorAll('.preview').forEach((button, i) => {
    button.classList.toggle('on', i === index)
    button.setAttribute('aria-pressed', i === index)
  })
}

function settingsView(text) {
  return `
    <div class="page-title"><h1>${text.settings}</h1>
      <button class="studio-link" onclick="openStudio()">${settingsIcon}${labels[lang].personalize}</button>
    </div>
    <div class="preferences">
      <div><b>${icon('layers')}${text.background}</b>
        <div class="grid">${backgroundNames[lang]
          .map(
            (name, i) => `
          <button class="preview ${bg === i ? 'on' : ''}" aria-pressed="${bg === i}" onclick="selectBackground(${i})">
            <canvas width="248" height="108"></canvas>
            <span>${name}${icon('check')}</span>
          </button>`,
          )
          .join('')}
        </div>
      </div>
      <div><b>${icon('locale')}${text.language}</b>
        <div class="langs card">${languageButtons()}</div>
      </div>
    </div>`
}
