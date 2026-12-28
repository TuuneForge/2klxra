render()
requestAnimationFrame(animate)
if (lang === HEBREW || selection === TURKISH_THEME) intro()
if (!save.v7welcome)
  setTimeout(
    () => {
      if (!$('#cinema')) {
        notifyUI(labels[lang].update, 'update')
        save.v7welcome = 1
      }
    },
    lang === HEBREW || selection === TURKISH_THEME ? 12800 : 0,
  )
