const PAGE = Object.freeze({
  LOGIN: -3,
  CHECKING: -2,
  USERNAME: -1,
  OVERVIEW: 0,
  PRODUCTS: 1,
  SYSTEM: 2,
  SETTINGS: 3,
})
const HEBREW = 4
const $ = (s) => document.querySelector(s),
  box = $('main'),
  ui = $('#ui'),
  save = localStorage
function greeting() {
  const hour = new Date().getHours()
  if (hour < 12) return ['Good morning', 'Günaydın', 'Доброе утро', 'Buenos días', 'בוקר טוב'][lang]
  if (hour >= 18)
    return ['Good evening', 'İyi akşamlar', 'Добрый вечер', 'Buenas noches', 'ערב טוב'][lang]
  return words[lang].afternoon
}
function demoNotice() {
  notifyUI(words[lang].unavailable, 'error')
}
const TURKISH_THEME = 5
let selection = Number(save.language) || 0
if (!names[selection]) selection = 0
function localeFor(i) {
  return i === TURKISH_THEME ? 1 : i
}
let lang = localeFor(selection),
  bg = +save.background || 0,
  page = PAGE.LOGIN,
  user = save.username || '',
  remember = !!user,
  start = 0,
  key = '',
  light = save.light === '1'
function logo(n) {
  if (selection === TURKISH_THEME) return moon('logo', n)
  return (
    '<svg width="' +
    n +
    '" height="' +
    n +
    '" viewBox="0 0 100 100" fill="currentColor">' +
    (lang === HEBREW
      ? '<path fill="none" stroke="currentColor" stroke-width="7" d="M50 7L94 78H6Z M50 93L94 22H6Z"/>'
      : '<path d="M41 2H62C96 2 103 48 69 61L100 98H78L56 70L49 52Q87 40 66 21Q62 18 47 18Z"/><path fill="none" stroke="currentColor" stroke-width="3.7" d="M39 9L46 32H72L51 47L59 70L39 56L19 70L26 47L6 32H32Z M22 61L17 94L30 84L32 71L45 66"/>') +
    '</svg>'
  )
}
function fit() {
  box.style.scale = Math.min(
    1,
    (innerWidth - 12) / parseInt(box.style.width),
    (innerHeight - 12) / parseInt(box.style.height),
  )
}
onresize = fit
function language(i) {
  if ($('#cinema') || !names[i]) return
  const play = (i === 4 || i === TURKISH_THEME) && selection !== i
  if (selection !== i) {
    clearTimeout(noticeTimer)
    $('#toast')?.remove()
  }
  save.language = selection = i
  lang = localeFor(i)
  render()
  if (play) intro()
}
let requestedLight = light
let themeTransition
function theme() {
  const toggle = $('#theme-toggle')
  if (!toggle || $('#cinema')) return
  themeTransition?.skipTransition()
  requestedLight = !requestedLight
  const applyTheme = () => {
    light = requestedLight
    save.light = +light
    box.classList.toggle('light', light)
    $('#theme-toggle')?.setAttribute('aria-pressed', String(light))
    paint(performance.now())
  }
  if (!document.startViewTransition) {
    applyTheme()
    return
  }
  const bounds = toggle.getBoundingClientRect()
  const x = bounds.left + bounds.width / 2
  const y = bounds.top + bounds.height / 2
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
  const root = document.documentElement
  root.style.setProperty('--reveal-origin', x + 'px ' + y + 'px')
  root.style.setProperty('--reveal-size', Math.ceil(radius) + 'px')
  root.classList.add('switching-theme')
  const transition = document.startViewTransition(applyTheme)
  themeTransition = transition
  transition.finished.finally(() => {
    if (themeTransition !== transition) return
    themeTransition = null
    root.classList.remove('switching-theme')
  })
}
function go(i) {
  const current = $('.board')
  if (
    current &&
    i >= PAGE.OVERVIEW &&
    current.dataset.selection === String(selection) &&
    box.classList.contains('light') === light &&
    !$('#studio')
  ) {
    if (page !== i) switchPanel(i)
    return
  }
  box.classList.toggle('expanding', page < PAGE.OVERVIEW && i >= 0)
  page = i
  start = performance.now()
  last = -100
  render()
}
function render() {
  themeTransition?.skipTransition()
  const text = words[lang],
    board = page >= PAGE.OVERVIEW,
    login = page === PAGE.LOGIN
  box.classList.toggle('checking', !board && !login)
  document.documentElement.lang = codes[lang]
  box.classList.toggle('hebrew', lang === HEBREW)
  if (lang !== HEBREW) pointer.hidden = true
  box.style.width = (board ? 960 : login ? 750 : 520) + 'px'
  box.style.height = (board ? 550 : login ? 478 : 440) + 'px'
  fit()
  box.classList.toggle('light', light)

  const { controls, head } = windowHeader(text, board)
  let html
  if (login) html = head + loginView(text)
  else if (board) html = head + '<article class="panel"></article>'
  else html = setupView(text, controls)
  ui.innerHTML =
    '<section class="' + (board ? 'board' : login ? '' : 'check') + '">' + html + '</section>'
  decorate()
  if (!board && !login) $('section').style.background = 'transparent'
  if (login) {
    $('#key').value = key
    if (lang === HEBREW) $('section').classList.add('flag')
  }
  if (page === PAGE.USERNAME) $('#name').value = user || save.localName || ''
  if (board) {
    $('.board').dataset.selection = selection
    mountDashboard()
  }
  if ($('form'))
    $('form').onsubmit = (e) => {
      e.preventDefault()
      if (login) {
        key = ''
        go(PAGE.CHECKING)
      } else if ($('#name').value.trim()) {
        user = $('#name').value.trim()
        if (remember) save.username = user
        const fresh = !save.joined
        if (fresh) save.joined = new Date().toLocaleDateString(codes[lang])
        go(PAGE.OVERVIEW)
        notifyUI(fresh ? labels[lang].created : labels[lang].saved)
      }
    }
}
