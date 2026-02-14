import { useNavigate } from 'react-router-dom';
import { generateShareUrl } from '@/features/export';
import { SCENARIO_CONFIGS } from './scenarioConfigs';
import styles from './ScenariosPage.module.css';

export function ScenariosPage(): JSX.Element {
  const navigate = useNavigate();

  const handleOpenModel = (config: (typeof SCENARIO_CONFIGS)[0]['config']) => {
    const fullUrl = generateShareUrl(config);
    const path = fullUrl.replace(window.location.origin, '') || '/calculator';
    navigate(path);
  };

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Interactive scenarios</h1>
      <p className={styles.subtitle}>
        Pre-built examples from real engineering problems. Open any model in the calculator.
      </p>
      <div className={styles.grid}>
        {SCENARIO_CONFIGS.map((scenario) => (
          <article key={scenario.id} className={styles.card}>
            <div className={styles.cardImage} aria-hidden>
              <span className={styles.cardImageLabel}>{scenario.config.type}</span>
            </div>
            <div className={styles.cardBody}>
              <h2 className={styles.cardTitle}>{scenario.title}</h2>
              <p className={styles.cardDescription}>{scenario.description}</p>
              <button
                type="button"
                className={styles.openBtn}
                onClick={() => handleOpenModel(scenario.config)}
              >
                Open Model
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
