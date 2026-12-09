import { useState } from 'react'
import Button from '@components/common/Button'
import { useI18n } from '@hooks/useI18n'
import styles from './StudioActivities.module.css'

export function StressManagement({ onExit }) {
  const { t, format } = useI18n()
  const items = t.studio.stress.items
  const [checked, setChecked] = useState([])

  const toggleItem = (index) => {
    setChecked((prev) =>
      prev.includes(index) ? prev.filter((item) => item !== index) : [...prev, index],
    )
  }

  return (
    <div className={styles.panel}>
      <div className={styles.headerRow}>
        <div>
          <h2 className={styles.title}>{t.studio.stress.heading}</h2>
          <p className={styles.subtitle}>{t.studio.stress.intro}</p>
        </div>
        <Button variant="ghost" onClick={onExit}>
          {t.common.exit}
        </Button>
      </div>

      <ul className={styles.checklist}>
        {items.map((item, idx) => (
          <li key={item}>
            <label className={styles.checkLabel}>
              <input
                type="checkbox"
                className={styles.checkbox}
                checked={checked.includes(idx)}
                onChange={() => toggleItem(idx)}
              />
              <span>{item}</span>
            </label>
          </li>
        ))}
      </ul>

      <div className={styles.controlsRow}>
        <span className={styles.subtitle}>
          {format(t.studio.stress.selectedCount, {
            count: checked.length,
            total: items.length,
          })}
        </span>
        <Button variant="secondary" onClick={() => setChecked([])}>
          {t.common.reset}
        </Button>
      </div>
    </div>
  )
}

export default StressManagement
