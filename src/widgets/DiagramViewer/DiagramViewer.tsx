import { useRef, useEffect, useState } from 'react';
import * as d3 from 'd3';
import type { BeamConfig } from '@/features/calculation';
import type { BeamResult } from '@/entities/diagram';
import styles from './DiagramViewer.module.css';

const WIDTH = 700;
const HEIGHT_BEAM = 80;
const HEIGHT_DIAGRAM = 120;
const MARGIN = { top: 16, right: 16, bottom: 32, left: 48 };

interface DiagramViewerProps {
  config: BeamConfig;
  result: BeamResult;
}

export function DiagramViewer({ config, result }: DiagramViewerProps): JSX.Element {
  const svgRef = useRef<SVGSVGElement>(null);
  const [hovered, setHovered] = useState<{
    x: number;
    M: number;
    Q: number;
    N?: number;
  } | null>(null);

  useEffect(() => {
    if (!svgRef.current || !result.x.length) return;

    const hasN = result.N && result.N.length === result.x.length;
    const totalHeight =
      HEIGHT_BEAM +
      HEIGHT_DIAGRAM * (hasN ? 3 : 2) +
      MARGIN.top +
      MARGIN.bottom * (hasN ? 3 : 2) +
      MARGIN.left;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();
    svg.attr('width', WIDTH).attr('height', totalHeight);

    const L = Math.max(...result.x);
    const scaleX = d3.scaleLinear().domain([0, L]).range([MARGIN.left, WIDTH - MARGIN.right]);

    const maxM = Math.max(...result.M.map(Math.abs), 1);
    const maxQ = Math.max(...result.Q.map(Math.abs), 1);
    const maxN = result.N ? Math.max(...result.N.map(Math.abs), 1) : 0;
    const scaleM = d3
      .scaleLinear()
      .domain([-maxM, maxM])
      .range([HEIGHT_DIAGRAM - 10, 10]);
    const scaleQ = d3
      .scaleLinear()
      .domain([-maxQ, maxQ])
      .range([HEIGHT_DIAGRAM - 10, 10]);
    const scaleN = d3
      .scaleLinear()
      .domain([-maxN, maxN])
      .range([HEIGHT_DIAGRAM - 10, 10]);

    const defScale = 1;
    const maxDef = Math.max(...result.deformedY.map(Math.abs), 1e-6);
    const scaleDef = d3
      .scaleLinear()
      .domain([-maxDef, maxDef])
      .range([30, -30]);

    let yBeam = MARGIN.top;
    const gBeam = svg.append('g').attr('transform', `translate(0, ${yBeam})`);

    gBeam
      .append('line')
      .attr('x1', scaleX(0))
      .attr('x2', scaleX(L))
      .attr('y1', HEIGHT_BEAM / 2)
      .attr('y2', HEIGHT_BEAM / 2)
      .attr('stroke', 'var(--gray-700)')
      .attr('stroke-width', 3);

    const deformedPoints: [number, number][] = result.x.map((xx, i) => [
      scaleX(xx),
      HEIGHT_BEAM / 2 + defScale * scaleDef(result.deformedY[i] ?? 0),
    ]);
    gBeam
      .append('path')
      .attr('d', d3.line<[number, number]>()(deformedPoints))
      .attr('fill', 'none')
      .attr('stroke', 'var(--diagram-deformed)')
      .attr('stroke-width', 2)
      .attr('opacity', 0.8);

    const lineM = d3
      .line<{ x: number; y: number }>()
      .x((d) => scaleX(d.x))
      .y((d) => scaleM(d.y));
    const lineQ = d3
      .line<{ x: number; y: number }>()
      .x((d) => scaleX(d.x))
      .y((d) => scaleQ(d.y));
    const lineN = d3
      .line<{ x: number; y: number }>()
      .x((d) => scaleX(d.x))
      .y((d) => scaleN(d.y));

    const dataM = result.x.map((x, i) => ({ x, y: result.M[i] }));
    const dataQ = result.x.map((x, i) => ({ x, y: result.Q[i] }));
    const dataN = result.N ? result.x.map((x, i) => ({ x, y: result.N![i] })) : [];

    yBeam += HEIGHT_BEAM + MARGIN.bottom;
    const gM = svg
      .append('g')
      .attr('transform', `translate(0, ${yBeam})`)
      .attr('class', styles.diagramGroup);
    gM.append('text').attr('x', MARGIN.left - 8).attr('y', 14).attr('fill', 'var(--diagram-M)').text('M');
    gM
      .append('path')
      .datum(dataM)
      .attr('d', lineM)
      .attr('fill', 'none')
      .attr('stroke', 'var(--diagram-M)')
      .attr('stroke-width', 2);
    gM
      .append('line')
      .attr('x1', scaleX(0))
      .attr('x2', scaleX(L))
      .attr('y1', scaleM(0))
      .attr('y2', scaleM(0))
      .attr('stroke', 'var(--gray-300)')
      .attr('stroke-dasharray', '4 2');

    yBeam += HEIGHT_DIAGRAM + MARGIN.bottom;
    const gQ = svg
      .append('g')
      .attr('transform', `translate(0, ${yBeam})`)
      .attr('class', styles.diagramGroup);
    gQ.append('text').attr('x', MARGIN.left - 8).attr('y', 14).attr('fill', 'var(--diagram-Q)').text('Q');
    gQ
      .append('path')
      .datum(dataQ)
      .attr('d', lineQ)
      .attr('fill', 'none')
      .attr('stroke', 'var(--diagram-Q)')
      .attr('stroke-width', 2);
    gQ
      .append('line')
      .attr('x1', scaleX(0))
      .attr('x2', scaleX(L))
      .attr('y1', scaleQ(0))
      .attr('y2', scaleQ(0))
      .attr('stroke', 'var(--gray-300)')
      .attr('stroke-dasharray', '4 2');

    if (hasN && dataN.length) {
      yBeam += HEIGHT_DIAGRAM + MARGIN.bottom;
      const gN = svg
        .append('g')
        .attr('transform', `translate(0, ${yBeam})`)
        .attr('class', styles.diagramGroup);
      gN.append('text').attr('x', MARGIN.left - 8).attr('y', 14).attr('fill', 'var(--diagram-N)').text('N');
      gN
        .append('path')
        .datum(dataN)
        .attr('d', lineN)
        .attr('fill', 'none')
        .attr('stroke', 'var(--diagram-N)')
        .attr('stroke-width', 2);
      gN
        .append('line')
        .attr('x1', scaleX(0))
        .attr('x2', scaleX(L))
        .attr('y1', scaleN(0))
        .attr('y2', scaleN(0))
        .attr('stroke', 'var(--gray-300)')
        .attr('stroke-dasharray', '4 2');
    }

    const bisect = d3.bisector((d: { x: number }) => d.x).left;
    const trigger = svg.append('rect').attr('width', WIDTH).attr('height', totalHeight).attr('fill', 'none').attr('pointer-events', 'all');

    trigger
      .on('mousemove', function (event) {
        const xm = scaleX.invert(d3.pointer(event)[0]);
        const i = Math.min(bisect(dataM, xm), dataM.length - 1);
        const d = dataM[i];
        if (d) {
          setHovered({
            x: d.x,
            M: result.M[i],
            Q: result.Q[i],
            N: result.N?.[i],
          });
        }
      })
      .on('mouseleave', () => setHovered(null));
  }, [config, result]);

  return (
    <div className={styles.wrapper}>
      <svg ref={svgRef} className={styles.svg} />
      {hovered && (
        <div
          className={styles.tooltip}
          style={{
            left: MARGIN.left + ((hovered.x / Math.max(...result.x)) * (WIDTH - MARGIN.left - MARGIN.right)),
          }}
        >
          <div>x = {hovered.x.toFixed(2)} m</div>
          <div>M = {hovered.M.toFixed(0)} N·m</div>
          <div>Q = {hovered.Q.toFixed(0)} N</div>
          {hovered.N !== undefined && <div>N = {hovered.N.toFixed(0)} N</div>}
        </div>
      )}
    </div>
  );
}
