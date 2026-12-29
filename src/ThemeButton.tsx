import { useState } from 'react'
import Icon from './Icon'

/** Switches between day and night. index.html applies the choice before the first paint. */
export default function ThemeButton() {
  const [theme, setTheme] = useState(document.documentElement.dataset.theme)
  const other = theme === 'dark' ? 'light' : 'dark'

  function change() {
    document.documentElement.dataset.theme = other
    localStorage.setItem('theme', other)
    setTheme(other)
  }

  return (
    <button type="button" className="round" onClick={change} aria-label={`Switch to ${other === 'dark' ? 'night' : 'day'} mode`}>
      <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
    </button>
  )
}
