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
function theme() {
  light = !light
  save.light = +light
  box.classList.toggle('light', light)
}
function go(i) {
  box.classList.toggle('expanding', page < PAGE.OVERVIEW && i >= 0)
  page = i
  start = performance.now()
  last = -100
  render()
}
function render() {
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
  else if (board) html = head + dashboardView(text)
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
  if (page === PAGE.SETTINGS)
    document.querySelectorAll('.preview canvas').forEach((el, i) => {
      const id = (lang === HEBREW ? 'blue' : 'white') + i
      if (!previewCache.has(id)) {
        const img = document.createElement('canvas')
        img.width = el.width
        img.height = el.height
        draw(img, 1.1, i, true)
        previewCache.set(id, img)
      }
      el.getContext('2d').drawImage(previewCache.get(id), 0, 0)
    })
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
