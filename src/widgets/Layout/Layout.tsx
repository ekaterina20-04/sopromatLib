import { Outlet } from 'react-router-dom';
import { NavLink } from 'react-router-dom';
import styles from './Layout.module.css';

export function Layout(): JSX.Element {
  return (
    <div className={styles.root}>
      <header className={styles.header}>
        <nav className={styles.nav}>
          <NavLink
            to="/calculator"
            className={({ isActive }) => (isActive ? styles.active : '')}
            end
          >
            Calculator
          </NavLink>
          <NavLink to="/theory" className={({ isActive }) => (isActive ? styles.active : '')}>
            Theory
          </NavLink>
          <NavLink to="/scenarios" className={({ isActive }) => (isActive ? styles.active : '')}>
            Scenarios
          </NavLink>
        </nav>
        <h1 className={styles.title}>SopromatLab</h1>
      </header>
      <main className={styles.main}>
        <Outlet />
      </main>
    </div>
  );
}
