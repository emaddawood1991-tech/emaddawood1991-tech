import {makeScene2D, Rect, Txt, Line, Circle, Layout} from '@motion-canvas/2d';
import {all, createRef, createRefArray, waitFor, easeOutCubic, easeInOutCubic, chain} from '@motion-canvas/core';

/** Agentoon Ep50 · GEO explanatory illustration (Motion Canvas): sources flow into a generative engine, which writes an answer with citations.
 *  EXPLANATORY ILLUSTRATION: the source names and the answer text are examples, not a real AI response. */
const M = '#E83CC0', NAVY = '#101820', IV = '#EAE5DA', GR = '#171A20';
export default makeScene2D(function* (view) {
  view.fill('#160B24');
  const cards = createRefArray<Rect>(); const lines = createRefArray<Line>(); const orb = createRef<Circle>(); const ring = createRef<Circle>();
  const ans = createRef<Rect>(); const out = createRef<Line>(); const cite = createRefArray<Rect>(); const pk = createRef<Circle>();
  const xs = [-330, 0, 330]; const names = ['SOURCE A', 'YOUR WEBSITE', 'SOURCE B'];
  xs.forEach((x, i) => {
    const mine = i === 1;
    view.add(<Rect ref={cards} x={x} y={-330} width={310} height={176} radius={22} fill={GR} stroke={mine ? M : '#5A6478'} lineWidth={mine ? 8 : 4} opacity={0} scale={0.85} layout={false}>
      <Txt text={names[i]} fill={mine ? M : '#B9C0CE'} fontFamily="DejaVu Sans" fontWeight={800} fontSize={28} y={-56} />
      <Rect width={220} height={14} radius={7} fill={mine ? M : '#3B4457'} y={-10} /><Rect width={170} height={14} radius={7} fill="#3B4457" y={22} /><Rect width={200} height={14} radius={7} fill="#3B4457" y={54} />
    </Rect>);
    view.add(<Line ref={lines} points={[[x, -240], [0, -192]]} stroke={mine ? M : '#5A6478'} lineWidth={mine ? 8 : 4} lineDash={[18, 14]} end={0} />);
  });
  view.add(<Circle ref={ring} y={-110} size={210} stroke={M} lineWidth={4} opacity={0} />);
  view.add(<Circle ref={orb} size={170} y={-110} fill="#241B3A" stroke={M} lineWidth={8} opacity={0} scale={0.6}><Txt text="AI" fill={IV} fontFamily="DejaVu Sans" fontWeight={900} fontSize={72} /></Circle>);
  view.add(<Txt text="GENERATIVE ENGINE" fill="#B9C0CE" fontFamily="DejaVu Sans" fontWeight={700} fontSize={28} y={-6} opacity={() => orb().opacity()} />);
  view.add(<Line ref={out} points={[[0, 22], [0, 62]]} stroke={M} lineWidth={8} endArrow end={0} />);
  view.add(<Rect ref={ans} y={195} width={940} height={260} radius={26} fill={GR} stroke={M} lineWidth={6} opacity={0} scale={0.9} layout={false}>
    <Txt text="ANSWER (EXAMPLE)" fill={M} fontFamily="DejaVu Sans" fontWeight={800} fontSize={30} x={-250} y={-102} />
    <Txt text="Local, original info with evidence is easier to reference." fill={IV} fontFamily="DejaVu Sans" fontWeight={700} fontSize={44} y={-24} width={860} textWrap />
    <Txt text="Hours, facts and sources come together." fill="#B9C0CE" fontFamily="DejaVu Sans" fontWeight={600} fontSize={32} y={86} width={860} textWrap />
  </Rect>);
  ['[1] YOUR WEBSITE', '[2] SOURCE B'].forEach((t, i) => view.add(
    <Rect ref={cite} x={-80 + i * 380} y={364} width={360} height={64} radius={33} fill={i === 0 ? M : '#3B4457'} opacity={0} scale={0.8}><Txt text={t} fill={i === 0 ? '#FFFFFF' : IV} fontFamily="DejaVu Sans" fontWeight={800} fontSize={32} /></Rect>));
  view.add(<Circle ref={pk} size={30} fill={M} x={0} y={-240} opacity={0} />);
  yield* waitFor(0.5);
  for (let i = 0; i < 3; i++) yield* all(cards[i].opacity(1, 0.3), cards[i].scale(1, 0.35, easeOutCubic));
  yield* all(orb().opacity(1, 0.3), orb().scale(1, 0.4, easeOutCubic), ring().opacity(0.6, 0.4));
  yield* all(...lines.map((l) => l.end(1, 0.6, easeInOutCubic)));
  // information flows: packets travel from each source card into the engine
  for (let i = 0; i < 3; i++) {
    pk().position([xs[i], -240]); pk().opacity(1); pk().fill(i === 1 ? M : '#8A93A6');
    yield* all(pk().x(0, 0.45, easeInOutCubic), pk().y(-192, 0.45, easeInOutCubic));
    yield* all(orb().scale(1.1, 0.1).to(1, 0.12), ring().size(240, 0.2).to(210, 0.2));
  }
  pk().opacity(0);
  yield* out().end(1, 0.4);
  yield* all(ans().opacity(1, 0.35), ans().scale(1, 0.4, easeOutCubic));
  yield* chain(cite[0].opacity(1, 0.2), cite[1].opacity(1, 0.2));
  yield* all(cite[0].scale(1, 0.3, easeOutCubic), cite[1].scale(1, 0.3, easeOutCubic));
  yield* waitFor(0.6);
  for (let k = 0; k < 6; k++) yield* all(ring().size(240, 0.55).to(210, 0.55), cite[0].scale(1.05, 0.55).to(1, 0.55));
});
