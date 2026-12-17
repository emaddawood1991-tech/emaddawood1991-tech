import {makeScene2D, Rect, Txt, Line, Circle} from '@motion-canvas/2d';
import {all, createRef, waitFor, createRefArray, easeOutCubic} from '@motion-canvas/core';

/** Agentoon V4 · Motion Canvas proof: a 4-step workflow diagram that builds progressively; a data packet travels along the connectors. */
export default makeScene2D(function* (view) {
  const steps = [['RESEARCH', '#C6A66B'], ['STRATEGY', '#B6F24A'], ['SCRIPT', '#FFB23E'], ['REVIEW', '#36B879']];
  const boxes = createRefArray<Rect>(); const links = createRefArray<Line>(); const packet = createRef<Circle>();
  const title = createRef<Txt>();
  view.add(<Txt ref={title} text="WORKFLOW" fill="#EAE5DA" fontFamily="DejaVu Sans" fontWeight={900} fontSize={96} y={-780} opacity={0} />);
  steps.forEach(([label, color], i) => {
    const y = -420 + i * 300;
    view.add(
      <Rect ref={boxes} width={760} height={150} y={y} radius={26} fill="#171A20" stroke={color} lineWidth={6} opacity={0} scale={0.8}>
        <Txt text={`${i + 1}  ${label}`} fill="#EAE5DA" fontFamily="DejaVu Sans" fontWeight={800} fontSize={58} />
      </Rect>,
    );
    if (i < steps.length - 1) view.add(<Line ref={links} points={[[0, y + 75], [0, y + 225]]} stroke={color} lineWidth={8} endArrow end={0} />);
  });
  view.add(<Circle ref={packet} size={34} fill="#B6F24A" x={0} y={-420} opacity={0} />);
  yield* title().opacity(1, 0.4);
  for (let i = 0; i < steps.length; i++) {
    yield* all(boxes[i].opacity(1, 0.3), boxes[i].scale(1, 0.35, easeOutCubic));
    if (i < steps.length - 1) {
      yield* links[i].end(1, 0.35);
    }
  }
  packet().opacity(1);
  for (let i = 0; i < steps.length - 1; i++) {
    yield* packet().y(-420 + (i + 1) * 300, 0.4, easeOutCubic);
    yield* boxes[i + 1].scale(1.06, 0.12).to(1, 0.12);
  }
  yield* waitFor(0.3);
});
