// Run before first paint on both pages. React takes over after mounting.
(() => {
  let dark = false
  try {
    dark = localStorage.getItem('portfolio-theme') === 'dark'
  } catch { /* Storage may be disabled. */ }
  document.documentElement.classList.toggle('dark', dark)
  document.querySelector('meta[name="theme-color"]').content = dark ? '#17181b' : '#ffffff'
})()
