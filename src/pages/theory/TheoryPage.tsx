import { useState } from 'react';
import styles from './TheoryPage.module.css';

const SECTIONS = [
  {
    id: 'cantilever',
    title: 'Cantilever beam',
    content: (
      <>
        <p>Fixed at one end, free at the other. Length L.</p>
        <h3>Reactions</h3>
        <p>
          <strong>R</strong> = ΣF (vertical reaction at support). <strong>M_fixed</strong> = Σ F·(L − a)
          − Σ M₀ (reaction moment).
        </p>
        <h3>Internal forces</h3>
        <p>
          For a point force F at position a: <strong>Q(x)</strong> = 0 for x &lt; a, and <strong>Q(x)</strong> = −F
          for x ≥ a. <strong>M(x)</strong> = −F·(L − a) for x &lt; a, and <strong>M(x)</strong> = −F·(L − x) for x ≥ a.
        </p>
        <h3>Deflection</h3>
        <p>
          For x ≤ a: <strong>v(x)</strong> = (F / (6·E·I))·(3·a·x² − x³). Maximum deflection at the free end.
        </p>
        <p className={styles.formula}>v_max at x = L</p>
      </>
    ),
  },
  {
    id: 'simply-supported',
    title: 'Simply supported beam',
    content: (
      <>
        <p>Pinned at both ends. Length L. Statically determinate.</p>
        <h3>Reactions</h3>
        <p>
          For point force F at position a: <strong>R₁</strong> = F·(L − a)/L, <strong>R₂</strong> = F·a/L.
        </p>
        <h3>Internal forces</h3>
        <p>
          <strong>Q(x)</strong> = R₁ for x &lt; a, and <strong>Q(x)</strong> = R₁ − F for x ≥ a.{' '}
          <strong>M(x)</strong> = R₁·x for x ≤ a, and <strong>M(x)</strong> = R₁·x − F·(x − a) for x &gt; a.
        </p>
        <h3>Deflection</h3>
        <p>
          Maximum deflection for force at center: <strong>v_max</strong> = (F·L³) / (48·E·I).
        </p>
        <p className={styles.formula}>v_max = F·L³ / (48·E·I)  (F at mid-span)</p>
      </>
    ),
  },
  {
    id: 'overhang',
    title: 'Overhanging beam',
    content: (
      <>
        <p>Span L with overhang of length c. Supports at 0 and L; load can be on overhang (e.g. at L + d).</p>
        <h3>Reactions</h3>
        <p>
          For force F at L + d (d ≤ c): <strong>R_B</strong> = F·(L + d)/L, <strong>R_A</strong> = −F·d/L.
        </p>
        <h3>Internal forces</h3>
        <p>
          On span [0, L]: <strong>M(x)</strong> = R_A·x. On overhang [L, L + c]: <strong>M(x)</strong> = −F·(x − L − d).
          Negative moment above the right support.
        </p>
      </>
    ),
  },
  {
    id: 'frame-g',
    title: 'Simple G-frame',
    content: (
      <>
        <p>Column of height H and horizontal beam of length L. Horizontal force F at beam end.</p>
        <h3>Internal forces</h3>
        <p>
          <strong>M_column</strong> = F·L (constant along column). <strong>M_beam(x)</strong> = F·(L − x).{' '}
          <strong>N_column</strong> = F (compression).
        </p>
        <p>Axial force N appears; the column carries both bending and axial load.</p>
      </>
    ),
  },
];

export function TheoryPage(): JSX.Element {
  const [openId, setOpenId] = useState<string | null>('cantilever');

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Theory</h1>
      <p className={styles.subtitle}>
        Reference formulas and brief derivations for each beam scheme. Expand a section to read.
      </p>
      <div className={styles.sections}>
        {SECTIONS.map((section) => (
          <section key={section.id} className={styles.section}>
            <button
              type="button"
              className={styles.sectionHeader}
              onClick={() => setOpenId((id) => (id === section.id ? null : section.id))}
              aria-expanded={openId === section.id}
            >
              <span>{section.title}</span>
              <span className={styles.chevron}>{openId === section.id ? '▼' : '▶'}</span>
            </button>
            {openId === section.id && (
              <div className={styles.sectionContent}>{section.content}</div>
            )}
          </section>
        ))}
      </div>
    </div>
  );
}
