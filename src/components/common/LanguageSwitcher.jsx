import { useI18n } from '@hooks/useI18n'
import styles from './LanguageSwitcher.module.css'

export function LanguageSwitcher({ id = 'language-selector' }) {
  const { language, setLanguage, languages, t } = useI18n()

  return (
    <div className={styles.wrapper}>
      <label htmlFor={id} className="sr-only">
        {t.languageLabel}
      </label>
      <select
        id={id}
        className={styles.select}
        value={language}
        onChange={(event) => setLanguage(event.target.value)}
        aria-label={t.languageLabel}
      >
        {languages.map((lang) => (
          <option key={lang.code} value={lang.code}>
            {lang.nativeLabel}
          </option>
        ))}
      </select>
    </div>
  )
}

export default LanguageSwitcher
