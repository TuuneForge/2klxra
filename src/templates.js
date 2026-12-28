const closeIcon = `<svg aria-hidden="true" viewBox="0 0 20 20"><path d="M5 5 15 15M15 5 5 15" /></svg>`

function languageButtons() {
  return [0, 1, 2, 3, TURKISH_THEME, HEBREW]
    .map(
      (index) =>
        `<button class="${selection === index ? 'on' : ''}" onclick="language(${index})">${names[index]}</button>`,
    )
    .join('')
}
const themeIcon = `
  <svg class="sun" viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42m0-14.14-1.42 1.42m-11.3 11.3-1.42 1.42"/>
  </svg>
  <svg class="moon" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M20.7 14A9 9 0 0 1 10 3.3 9 9 0 1 0 20.7 14Z"/>
  </svg>`
const signOutIcon = `<svg viewBox="0 0 24 24" aria-hidden="true">
  <path d="M10 4H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h5m-1-8h12m-5-5 5 5-5 5"/>
</svg>`
const settingsIcon = `<svg viewBox="0 0 24 24" aria-hidden="true">
  <path d="M3 7h4m6 0h8M3 17h8m6 0h4"/>
  <circle cx="10" cy="7" r="3"/><circle cx="14" cy="17" r="3"/>
</svg>`

function windowHeader(text, board) {
  const [closeText, minText, themeText] = [
    ['Close', 'Minimize', 'Switch theme'],
    ['Kapat', 'Küçült', 'Tema değiştir'],
    ['Закрыть', 'Свернуть', 'Сменить тему'],
    ['Cerrar', 'Minimizar', 'Cambiar tema'],
    ['סגירה', 'מזעור', 'החלפת ערכת נושא'],
  ][lang]
  const controls = `
    <i class="window-controls">
      <button
        type="button"
        id="close-window"
        title="${closeText}"
        aria-label="${closeText}"
        onclick="desktop('close')"
      >
        ${closeIcon}
      </button>
      <button
        type="button"
        id="min-window"
        title="${minText}"
        aria-label="${minText}"
        onclick="desktop('min')"
      >
        <svg aria-hidden="true" viewBox="0 0 20 20"><path d="M4 10H16" /></svg>
      </button>
    </i>
    <span class="drag-zone" aria-hidden="true"></span>
  `
  const navigation = board
    ? '<nav>' +
      [text.overview, text.products, text.system, text.settings]
        .map(
          (s, i) =>
            '<button aria-current="' +
            (i === page ? 'page' : 'false') +
            '" onclick="go(' +
            i +
            ')">' +
            s +
            '</button>',
        )
        .join('') +
      '</nav>'
    : ''
  const head = `
    <header>
      ${controls}${navigation}
      <span class="drag-zone" aria-hidden="true"></span>
      <div>
        <button type="button" id="theme-toggle" aria-pressed="${light}" title="${themeText}" aria-label="${themeText}" onclick="theme()">
          ${themeIcon}
        </button>
        ${board ? '<button title="' + text.signOut + '" onclick="go(PAGE.LOGIN)">' + signOutIcon + '</button>' : ''}
      </div>
    </header>
  `

  return { controls, head }
}
function loginView(text) {
  return `
        <form>
          ${logo(52)}
          <h2>${text.welcome}</h2>
          <p>${text.prompt}</p>
          <label for="key">${text.licenseKey}</label>
          <div class="row">
            <svg
              width="18"
              height="18"
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              stroke-width="1.6"
            >
              <circle cx="6" cy="6" r="4" />
              <path d="M9 9L18 18M14 14l2-2M16 16l2-2" />
            </svg>
            <input
              id="key"
              autocomplete="off"
              type="password"
              maxlength="32"
              placeholder="XXXX-XXXX-XXXX"
              oninput="key=this.value"
            />
            <button
              type="button"
              onclick="let k=$('#key');k.type=k.type==='text'?'password':'text'"
            >
              <svg
                width="19"
                height="18"
                viewBox="0 0 20 18"
                fill="none"
                stroke="currentColor"
                stroke-width="1.4"
              >
                <path d="M1 9Q10 -4 19 9Q10 22 1 9Z" />
                <circle cx="10" cy="9" r="3" />
              </svg>
            </button>
          </div>
          <label>
            <input
              type="checkbox"
              ${remember ? 'checked' : ''}
              onchange="remember=this.checked;if(!remember)save.removeItem('username')"
            />
            ${text.remember}
          </label>
          <button class="start">${text.start}</button>
        </form>
        <footer>
          <div style="font-size:19px">
            <button onclick="demoNotice()">⊕</button>
            <button title="Discord" onclick="demoNotice()">
              <svg width="19" height="15" viewBox="0 0 20 15">
                <path
                  fill="currentColor"
                  d="M3 2L8 0L9 2H11L12 0L17 2Q20 6 20 12L15 15L13 12H7L5 15L0 12Q0 6 3 2"
                />
                <circle cx="6.5" cy="8" r="1.8" />
                <circle cx="13.5" cy="8" r="1.8" />
              </svg>
            </button>
          </div>
          <span>© 2klxra · ${text.rights}</span>
          <button onclick="$('aside').hidden=!$('aside').hidden">
            ${names[selection]}
            <svg width="12" height="9" viewBox="0 0 12 9">
              <path d="M2 3L6 7L10 3" fill="none" stroke="currentColor" stroke-width="1.4" />
            </svg>
          </button>
          <aside hidden>${languageButtons()}</aside>
        </footer>
      `
}
function setupView(text, controls) {
  return (
    '<header>' +
    controls +
    '</header>' +
    (page === PAGE.CHECKING
      ? `
            <center style="margin-top:280px">
              <h2 style="font-size:18px">${text.checking}</h2>
              <br />
              <b class="card" style="padding:8px 18px" id="percent"></b>
            </center>
          `
      : `
            <form>
              <h2>${text.username}</h2>
              <div class="row">
                @
                <input required maxlength="24" id="name" autocomplete="off" />
              </div>
              <button class="white">${text.continue}　→</button>
            </form>
          `) +
    `
        <footer>
          <button onclick="go(PAGE.LOGIN)">‹　${text.back}</button>
          ●　${text.status}
        </footer>
      `
  )
}
function dashboardView(text) {
  const links = [text.website, 'Discord', text.docs, 'Telegram']
    .map(
      (s, i) =>
        '<button class="card" onclick="demoNotice()">' +
        ['◎', '☁', '◫', '➤'][i] +
        '　' +
        s +
        '<b style="float:right">↗</b></button>',
    )
    .join('')

  return [
    `
          <div class="hero">${logo(174)}</div>
          <p style="margin-top:14px">
            ▢　${new Date().toLocaleDateString(codes[lang], {
              weekday: 'long',
              month: 'long',
              day: 'numeric',
            })}
          </p>
          <div class="greeting" style="font-size:30px;margin-top:28px">${greeting()},</div>
          <h1
            id="user"
            style="font-size:46px;margin:4px 0 29px;max-width:500px;overflow:hidden"
          ></h1>
          <button class="white" onclick="go(PAGE.PRODUCTS)">${text.viewProducts}　 →</button>
          <div class="links">
            <b>${text.links}</b>
            <div>${links}</div>
          </div>
        `,
    `
          <div class="hero">${logo(174)}</div>
          <p>${text.products}</p>
          <h1 style="margin-top:35px">${text.empty}</h1>
          <button class="white" onclick="demoNotice()">${text.website} ↗</button>
        `,
    `
          <h1>${text.requirements}</h1>
          <div class="grid">
            ${['Windows 10 / 11', 'WebGL 2', 'Canvas 2D', 'Local Storage', 'JavaScript', 'CSS']
              .map((s) => '<div class="card">' + s + '</div>')
              .join('')}
          </div>
        `,
    `
          <h1>${text.settings}</h1>
          <div style="display:flex;gap:45px">
            <div>
              ${text.background}
              <div class="grid">
                ${backgroundNames[lang]
                  .map(
                    (s, i) =>
                      '<button class="preview ' +
                      (bg === i ? 'on' : '') +
                      '" onclick="save.background=bg=' +
                      i +
                      ';render()"><canvas width="248" height="108"></canvas>' +
                      s +
                      '</button>',
                  )
                  .join('')}
              </div>
            </div>
            <div>
              ${text.language}
              <div class="langs card" style="margin-top:18px">${languageButtons()}</div>
            </div>
          </div>
        `,
  ][page]
}
