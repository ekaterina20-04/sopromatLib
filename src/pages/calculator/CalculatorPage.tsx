import { BeamEditor } from '@/widgets/BeamEditor';
import styles from './CalculatorPage.module.css';

export function CalculatorPage(): JSX.Element {
  return (
    <div className={styles.page}>
      <BeamEditor />
    </div>
  );
}
