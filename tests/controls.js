const { app } = require('electron')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { once } = require('node:events')

function verifyControls() {
  const css = document.createElement('style')
  css.id = 'testing'
  css.textContent = '*{animation:none!important;transition:none!important}'
  document.head.append(css)
  let count = 0
  const test = (selector) => {
    const el = $(selector),
      r = el.getBoundingClientRect()
    if (r.width < 32 || r.height < 32 || getComputedStyle(el).webkitAppRegion !== 'no-drag')
      throw Error('Target size or drag region: ' + selector)
    for (const x of [r.left + 1, r.left + r.width / 2, r.right - 1])
      for (const y of [r.top + 1, r.top + r.height / 2, r.bottom - 1]) {
        if (document.elementFromPoint(x, y)?.closest('button') !== el)
          throw Error([selector, page, selection, x, y].join(' '))
        count++
      }
  }
  for (const bright of [false, true])
    for (let i = 0; i < names.length; i++) {
      light = bright
      selection = i
      lang = localeFor(i)
      for (let p = -3; p <= 3; p++) {
        go(p)
        if (p >= 0) {
          const marker = $('.tab-marker').getBoundingClientRect()
          const tab = document.querySelectorAll('nav button')[p]
          const target = tab.getBoundingClientRect()
          if (
            tab.getAttribute('aria-current') !== 'page' ||
            Math.abs(marker.left - target.left) > 1 ||
            Math.abs(marker.width - target.width) > 1
          )
            throw Error(`Tab alignment: theme=${bright} language=${i} page=${p}`)
        }
        test('#close-window')
        test('#min-window')
        for (const button of document.querySelectorAll('.window-controls button')) {
          if (button.offsetWidth !== 38 || !button.querySelector('svg path'))
            throw Error('Window control icon or bounds')
        }
        const a = $('#close-window').getBoundingClientRect(),
          b = $('#min-window').getBoundingClientRect()
        if (
          b.left <= a.right ||
          document.elementFromPoint((a.right + b.left) / 2, b.top + 16).closest('button')
        )
          throw Error('Overlapping controls')
        if (p === -3 || p >= 0) {
          test('.account')
          test('header [onclick="theme()"]')
          openStudio()
          test('#dismiss')
          $('#dismiss').click()
        }
      }
    }
  selection = lang = 1
  light = false
  go(0)
  $('#testing').remove()
  return count
}

function getButtonBounds() {
  const a = $('#close-window').getBoundingClientRect(),
    b = $('#min-window').getBoundingClientRect()
  return [a.left, a.top, b.left]
}
app.setPath('userData', fs.mkdtempSync(path.join(os.tmpdir(), '2klxra-test-')))
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
const timeout = setTimeout(() => app.exit(1), 30000)
app.once('browser-window-created', (_, win) => {
  const wc = win.webContents
  const errors = []
  wc.on('console-message', (e) => {
    if (e.level === 'error') errors.push(e.message)
  })
  wc.once('did-finish-load', async () => {
    const run = (code) => wc.executeJavaScript(code, true)
    const click = (x, y) => {
      for (const type of ['mouseMove', 'mouseDown', 'mouseUp']) {
        wc.sendInputEvent({ type, x, y, button: 'left', clickCount: 1 })
      }
    }
    try {
      await wait(850)
      const checks = await run(`(${verifyControls.toString()})()`)
      console.log('Hit-test points:', checks)
      await wait(800)
      assert.ok(
        await run(`(() => {
        const marker = $('.tab-marker')
        const start = marker.getBoundingClientRect().left
        const lastTab = document.querySelectorAll('nav button')[3]
        lastTab.click()
        const end = lastTab.getBoundingClientRect().left
        const slide = marker.getAnimations().find(a => a.transitionProperty === 'transform')
        if (!slide || !$('.panel').getAnimations().length) return false
        slide.currentTime = slide.effect.getTiming().duration / 2
        const middle = marker.getBoundingClientRect().left
        lastTab.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }))
        return start < middle && middle < end && page === 0 && marker === $('.tab-marker')
      })()`),
        'Animated navigation and arrow keys',
      )
      const [x, y, m] = await run(`(${getButtonBounds.toString()})()`)
      click(m - 1, y + 16)
      await wait(100)
      assert.ok(!win.isDestroyed() && !win.isMinimized())
      const minimized = once(win, 'minimize')
      click(m + 36, y + 36)
      await minimized
      await wait(160)
      assert.ok(win.isMinimized())
      const restored = once(win, 'restore')
      win.restore()
      await restored
      const deadline = Date.now() + 3000
      while (Date.now() < deadline && !(await run('!paused && !document.hidden'))) {
        await wait(50)
      }
      assert.ok(await run('!paused && !document.hidden'))
      await run("document.querySelector('#theme-toggle').click()")
      await wait(750)
      assert.ok(await run("light && box.classList.contains('light') && save.light === '1'"))
      await run('theme(); theme(); theme()')
      await wait(750)
      assert.ok(await run("!light && !themeTransition && save.light === '0'"))
      await run('language(5)')
      await wait(5200)
      assert.ok(await run("turkishFilm && box.classList.contains('fabric')"))
      await run('finishIntro(); language(4)')
      await wait(950)
      assert.ok(await run("document.querySelectorAll('#cinema > svg').length === 10"))
      await run('finishIntro(); language(1)')
      await wait(1100)
      assert.ok(await run("!document.querySelector('#cinema') && selection === 1"))
      assert.deepEqual(errors, [])
      const closed = once(win, 'closed')
      click(x + 1, y + 1)
      await closed
      console.log('PASS: gap, minimize, restore, close')
      clearTimeout(timeout)
      app.exit(0)
    } catch (e) {
      console.error(e)
      app.exit(1)
    }
  })
})
require('../main')
