import { useMemo, useState, useCallback } from 'react';
import { calculateBeam, type BeamConfig } from '@/features/calculation';
import { parseConfigFromUrl } from '@/features/export';
import { getContextualTooltip } from '@/features/tooltips';
import { MATERIALS, MATERIAL_NAMES } from '@/shared/config';
import type { Load, PointLoad, DistributedLoad, MomentLoad } from '@/entities/load';
import type { Material } from '@/entities/material';
import type { BeamType } from '@/entities/beam';
import {
  MIN_BEAM_LENGTH,
  MAX_BEAM_LENGTH,
  BEAM_LENGTH_STEP,
  MIN_LOAD,
  MAX_LOAD,
  LOAD_STEP,
} from '@/shared/config';
import { DiagramViewer } from '@/widgets/DiagramViewer';
import { ExportPanel } from '@/widgets/ExportPanel';
import styles from './BeamEditor.module.css';

const defaultMaterial: Material = MATERIALS.steel;

function getInitialConfig(): BeamConfig {
  return {
    type: 'simply-supported',
    length: 5,
    loads: [{ type: 'point', value: 1000, position: 2.5 }],
    material: defaultMaterial,
  };
}

export function BeamEditor(): JSX.Element {
  const [config, setConfig] = useState<BeamConfig>(() => parseConfigFromUrl() ?? getInitialConfig());

  const result = useMemo(() => calculateBeam(config), [config]);
  const tooltipText = useMemo(() => getContextualTooltip(config, result), [config, result]);

  const setType = useCallback((type: BeamType) => {
    setConfig((c) => ({ ...c, type }));
  }, []);

  const setLength = useCallback((length: number) => {
    setConfig((c) => ({ ...c, length }));
  }, []);

  const setOverhang = useCallback((overhang: number) => {
    setConfig((c) => ({ ...c, overhang }));
  }, []);

  const setHeight = useCallback((height: number) => {
    setConfig((c) => ({ ...c, height }));
  }, []);

  const addLoad = useCallback(
    (load: Load) => {
      setConfig((c) => ({ ...c, loads: [...c.loads, load] }));
    },
    []
  );

  const removeLoad = useCallback((index: number) => {
    setConfig((c) => ({ ...c, loads: c.loads.filter((_, i) => i !== index) }));
  }, []);

  const updateLoad = useCallback((index: number, load: Load) => {
    setConfig((c) => ({
      ...c,
      loads: c.loads.map((l, i) => (i === index ? load : l)),
    }));
  }, []);

  const setMaterial = useCallback((material: Material) => {
    setConfig((c) => ({ ...c, material }));
  }, []);

  return (
    <div className={styles.root}>
      <aside className={styles.controls}>
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Beam type</h2>
          <select
            className={styles.select}
            value={config.type}
            onChange={(e) => setType(e.target.value as BeamType)}
          >
            <option value="cantilever">Cantilever</option>
            <option value="simply-supported">Simply supported</option>
            <option value="overhang">Overhanging</option>
            <option value="frame-g">G-Frame</option>
          </select>
        </section>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Length (m)</h2>
          <input
            type="range"
            min={MIN_BEAM_LENGTH}
            max={MAX_BEAM_LENGTH}
            step={BEAM_LENGTH_STEP}
            value={config.length}
            onChange={(e) => setLength(Number(e.target.value))}
            className={styles.slider}
          />
          <span className={styles.value}>{config.length.toFixed(1)} m</span>
        </section>

        {(config.type === 'overhang' || config.type === 'frame-g') && (
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>
              {config.type === 'overhang' ? 'Overhang (m)' : 'Column height (m)'}
            </h2>
            <input
              type="range"
              min={0.5}
              max={5}
              step={0.1}
              value={config.type === 'overhang' ? (config.overhang ?? 1) : (config.height ?? 1)}
              onChange={(e) =>
                config.type === 'overhang'
                  ? setOverhang(Number(e.target.value))
                  : setHeight(Number(e.target.value))
              }
              className={styles.slider}
            />
            <span className={styles.value}>
              {(config.type === 'overhang' ? config.overhang ?? 1 : config.height ?? 1).toFixed(1)} m
            </span>
          </section>
        )}

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Material</h2>
          <select
            className={styles.select}
            value={config.material.name}
            onChange={(e) => {
              const name = e.target.value as Material['name'];
              setMaterial(name === 'custom' ? { name: 'custom', E: config.material.E } : MATERIALS[name]);
            }}
          >
            {MATERIAL_NAMES.map((n) => (
              <option key={n} value={n}>
                {n.charAt(0).toUpperCase() + n.slice(1)}
              </option>
            ))}
          </select>
          {config.material.name === 'custom' && (
            <label className={styles.label}>
              E (GPa)
              <input
                type="number"
                min={1}
                max={500}
                value={(config.material.E / 1e9).toFixed(0)}
                onChange={(e) => setMaterial({ name: 'custom', E: Number(e.target.value) * 1e9 })}
                className={styles.input}
              />
            </label>
          )}
        </section>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Loads</h2>
          <div className={styles.loadButtons}>
            <button
              type="button"
              className={styles.btn}
              onClick={() =>
                addLoad({
                  type: 'point',
                  value: 1000,
                  position: config.length / 2,
                  direction: 'vertical',
                })
              }
            >
              + Point force
            </button>
            <button
              type="button"
              className={styles.btn}
              onClick={() =>
                addLoad({
                  type: 'distributed',
                  value: 500,
                  start: config.length * 0.25,
                  end: config.length * 0.75,
                  distribution: 'uniform',
                })
              }
            >
              + Distributed
            </button>
            <button
              type="button"
              className={styles.btn}
              onClick={() =>
                addLoad({
                  type: 'moment',
                  value: 500,
                  position: config.length / 2,
                })
              }
            >
              + Moment
            </button>
          </div>

          {config.loads.map((load, index) => (
            <div key={index} className={styles.loadCard}>
              <span className={styles.loadType}>
                {load.type === 'point' && 'F'}
                {load.type === 'distributed' && 'q'}
                {load.type === 'moment' && 'M₀'}
              </span>
              {load.type === 'point' && (
                <>
                  <label className={styles.label}>
                    Value (N)
                    <input
                      type="range"
                      min={MIN_LOAD}
                      max={MAX_LOAD}
                      step={LOAD_STEP}
                      value={(load as PointLoad).value}
                      onChange={(e) =>
                        updateLoad(index, {
                          ...load,
                          value: Number(e.target.value),
                        } as PointLoad)
                      }
                    />
                    <span>{(load as PointLoad).value}</span>
                  </label>
                  <label className={styles.label}>
                    Position (m)
                    <input
                      type="range"
                      min={0}
                      max={config.length}
                      step={0.1}
                      value={(load as PointLoad).position}
                      onChange={(e) =>
                        updateLoad(index, {
                          ...load,
                          position: Number(e.target.value),
                        } as PointLoad)
                      }
                    />
                    <span>{(load as PointLoad).position.toFixed(1)}</span>
                  </label>
                  <select
                    value={(load as PointLoad).direction ?? 'vertical'}
                    onChange={(e) =>
                      updateLoad(index, {
                        ...load,
                        direction: e.target.value as 'vertical' | 'horizontal',
                      } as PointLoad)
                    }
                  >
                    <option value="vertical">Vertical</option>
                    <option value="horizontal">Horizontal</option>
                  </select>
                </>
              )}
              {load.type === 'distributed' && (
                <>
                  <label className={styles.label}>
                    q (N/m)
                    <input
                      type="range"
                      min={0}
                      max={5000}
                      step={100}
                      value={(load as DistributedLoad).value}
                      onChange={(e) =>
                        updateLoad(index, {
                          ...load,
                          value: Number(e.target.value),
                        } as DistributedLoad)
                      }
                    />
                    <span>{(load as DistributedLoad).value}</span>
                  </label>
                  <label className={styles.label}>
                    Start (m)
                    <input
                      type="range"
                      min={0}
                      max={config.length}
                      step={0.1}
                      value={(load as DistributedLoad).start}
                      onChange={(e) =>
                        updateLoad(index, {
                          ...load,
                          start: Number(e.target.value),
                        } as DistributedLoad)
                      }
                    />
                    <span>{(load as DistributedLoad).start.toFixed(1)}</span>
                  </label>
                  <label className={styles.label}>
                    End (m)
                    <input
                      type="range"
                      min={0}
                      max={config.length}
                      step={0.1}
                      value={(load as DistributedLoad).end}
                      onChange={(e) =>
                        updateLoad(index, {
                          ...load,
                          end: Number(e.target.value),
                        } as DistributedLoad)
                      }
                    />
                    <span>{(load as DistributedLoad).end.toFixed(1)}</span>
                  </label>
                  <select
                    value={(load as DistributedLoad).distribution ?? 'uniform'}
                    onChange={(e) =>
                      updateLoad(index, {
                        ...load,
                        distribution: e.target.value as 'uniform' | 'triangular',
                      } as DistributedLoad)
                    }
                  >
                    <option value="uniform">Uniform</option>
                    <option value="triangular">Triangular</option>
                  </select>
                </>
              )}
              {load.type === 'moment' && (
                <>
                  <label className={styles.label}>
                    M₀ (N·m)
                    <input
                      type="range"
                      min={-5000}
                      max={5000}
                      step={100}
                      value={(load as MomentLoad).value}
                      onChange={(e) =>
                        updateLoad(index, {
                          ...load,
                          value: Number(e.target.value),
                        } as MomentLoad)
                      }
                    />
                    <span>{(load as MomentLoad).value}</span>
                  </label>
                  <label className={styles.label}>
                    Position (m)
                    <input
                      type="range"
                      min={0}
                      max={config.length}
                      step={0.1}
                      value={(load as MomentLoad).position}
                      onChange={(e) =>
                        updateLoad(index, {
                          ...load,
                          position: Number(e.target.value),
                        } as MomentLoad)
                      }
                    />
                    <span>{(load as MomentLoad).position.toFixed(1)}</span>
                  </label>
                </>
              )}
              <button type="button" className={styles.removeBtn} onClick={() => removeLoad(index)}>
                Remove
              </button>
            </div>
          ))}
        </section>

        {tooltipText && (
          <div className={styles.tooltipBox} role="status">
            {tooltipText}
          </div>
        )}

        <ExportPanel config={config} />
      </aside>

      <div className={styles.diagramArea} data-export-diagrams>
        <DiagramViewer config={config} result={result} />
      </div>
    </div>
  );
}
