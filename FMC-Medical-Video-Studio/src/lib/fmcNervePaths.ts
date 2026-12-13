/**
 * FMC nerve pathways — SIMPLIFIED, schematic routes built from standard anatomy texts' order of structures (not tracings of a scan).
 * Coordinates are in a 0–100 unit box of a standard body-region view (x → patient's right on screen for an anterior view's right limb as drawn
 * here; y → inferior). Each route lists waypoints in anatomical order, so a drawn path always follows the real course: roots → exit → trunk → branches.
 * `compressionSite` marks the places where entrapment is described in physiotherapy teaching (for an optional subtle marker, never a diagnosis).
 * reviewed:false → a clinician must check every route before it is used in a published video.
 */
export type NerveWaypoint = {id: string; ar: string; en: string; x: number; y: number; compressionSite?: boolean};
export type NerveBranch = {id: string; ar: string; en: string; points: NerveWaypoint[]};
export type NerveRoute = {id: 'sciaticPosterior' | 'medianAnterior' | 'ulnarMedial' | 'brachialPlexusAnterior'; view: 'posterior' | 'anterior'; region: string; ar: string; en: string; trunk: NerveWaypoint[]; branches: NerveBranch[]; basis: string; schematic: true; reviewed: false};

const w = (id: string, en: string, ar: string, x: number, y: number, compressionSite = false): NerveWaypoint => ({id, en, ar, x, y, ...(compressionSite ? {compressionSite} : {})});

export const NERVE_ROUTES: Record<NerveRoute['id'], NerveRoute> = {
  sciaticPosterior: {
    id: 'sciaticPosterior', view: 'posterior', region: 'right lower limb, posterior view (pelvis → foot)', ar: 'العصب الوركي', en: 'Sciatic nerve',
    basis: 'Formed from L4–S3 anterior rami; exits the pelvis through the greater sciatic foramen (below piriformis), descends deep to gluteus maximus and biceps femoris, divides near the apex of the popliteal fossa into tibial and common fibular (peroneal) nerves.',
    trunk: [
      w('roots', 'L4–S3 nerve roots (lumbosacral spine)', 'جذور L4–S3 في أسفل الظهر', 30, 4, true),
      w('pelvis', 'Greater sciatic foramen, below piriformis', 'الثقبة الوركية الكبرى أسفل العضلة الكمثرية', 35, 15, true),
      w('gluteal', 'Deep gluteal region (under gluteus maximus)', 'العمق في منطقة الأرداف', 39, 25),
      w('thigh', 'Posterior thigh (deep to biceps femoris)', 'خلف الفخذ', 42, 44),
      w('popliteal', 'Apex of popliteal fossa — divides here', 'قمة الحفرة المأبضية حيث ينقسم', 44, 62),
    ],
    branches: [
      {id: 'tibial', en: 'Tibial nerve → posterior calf → behind medial malleolus → sole', ar: 'العصب الظنبوبي نحو ربلة الساق وباطن القدم', points: [
        w('tibialKnee', 'Popliteal fossa (between gastrocnemius heads)', 'خلف الركبة', 46, 68), w('tibialCalf', 'Posterior calf', 'خلف الساق', 47, 82), w('tibialAnkle', 'Behind medial malleolus (tarsal tunnel)', 'خلف الكعب الداخلي', 50, 93, true), w('tibialSole', 'Plantar foot', 'باطن القدم', 51, 98)]},
      {id: 'fibular', en: 'Common fibular (peroneal) nerve → around fibular neck → anterior leg → dorsum of foot', ar: 'العصب الشظوي المشترك نحو مقدمة الساق وظهر القدم', points: [
        w('fibNeck', 'Around the fibular neck (superficial)', 'حول عنق الشظية', 38, 71, true), w('fibLeg', 'Lateral/anterior leg', 'جانب الساق', 36, 84), w('fibFoot', 'Dorsum of foot', 'ظهر القدم', 35, 97)]},
    ],
    schematic: true, reviewed: false,
  },
  medianAnterior: {
    id: 'medianAnterior', view: 'anterior', region: 'right upper limb, anterior view (neck/shoulder → hand)', ar: 'العصب المتوسط', en: 'Median nerve',
    basis: 'Formed from the lateral and medial cords of the brachial plexus (C5–T1) near the axilla; runs medial in the arm, passes the cubital fossa, between the two heads of pronator teres, down the forearm, through the carpal tunnel under the flexor retinaculum, to the thumb, index, middle and radial half of the ring finger.',
    trunk: [
      w('plexus', 'Brachial plexus (C5–T1 roots) — cords unite', 'الضفيرة العضدية (C5–T1)', 22, 5, true),
      w('axilla', 'Axilla — median nerve forms', 'منطقة الإبط', 30, 15),
      w('arm', 'Medial arm beside the brachial artery', 'الجانب الداخلي للعضد', 35, 32),
      w('cubital', 'Cubital fossa (medial to biceps tendon)', 'ثنية المرفق', 38, 50),
      w('pronator', 'Between the two heads of pronator teres', 'بين رأسي العضلة الكابة المدورة', 40, 57, true),
      w('forearm', 'Forearm (between flexor muscles)', 'الساعد', 43, 74),
      w('carpal', 'Carpal tunnel (under the flexor retinaculum)', 'النفق الرسغي', 46, 88, true),
    ],
    branches: [
      {id: 'digital', en: 'Digital branches: thumb, index, middle, radial half of ring finger', ar: 'فروع الأصابع: الإبهام والسبابة والوسطى ونصف البنصر', points: [
        w('palm', 'Palm (thenar muscles, digital nerves)', 'راحة اليد', 48, 94), w('thumb', 'Thumb', 'الإبهام', 40, 99), w('index', 'Index finger', 'السبابة', 46, 100), w('middle', 'Middle finger', 'الوسطى', 52, 100)]},
    ],
    schematic: true, reviewed: false,
  },
  ulnarMedial: {
    id: 'ulnarMedial', view: 'anterior', region: 'right upper limb, anterior view (neck/shoulder → hand), ulnar side', ar: 'العصب الزندي', en: 'Ulnar nerve',
    basis: 'Continues the medial cord of the brachial plexus (C8–T1, often with a C7 contribution); runs along the medial arm, passes behind the medial epicondyle through the cubital tunnel at the elbow (the commonest site of entrapment), runs under flexor carpi ulnaris along the ulnar side of the forearm, enters the hand beside the pisiform through Guyon\'s canal, and supplies sensation to the little finger and the ulnar half of the ring finger.',
    trunk: [
      w('plexus', 'Medial cord of the brachial plexus (C8–T1)', 'الضفيرة العضدية (C8–T1)', 24, 5, true),
      w('axilla', 'Axilla — continues as the ulnar nerve', 'منطقة الإبط', 29, 16),
      w('arm', 'Medial arm', 'الجانب الداخلي للعضد', 32, 34),
      w('epicondyle', 'Behind the medial epicondyle — cubital tunnel (the "funny bone")', 'خلف الناتئ الإنسي للمرفق (النفق المرفقي)', 34, 52, true),
      w('forearm', 'Ulnar side of the forearm, under flexor carpi ulnaris', 'الجانب الزندي من الساعد', 45, 74),
      w('guyon', "Wrist: beside the pisiform through Guyon's canal", 'عند الرسغ (قناة غايون)', 53, 88, true),
    ],
    branches: [
      {id: 'digital', en: 'Hand: little finger and ulnar half of the ring finger', ar: 'اليد: الخنصر ونصف البنصر من جهة الخنصر', points: [
        w('hypothenar', 'Hypothenar region (palm, little-finger side)', 'جهة الخنصر من راحة اليد', 57, 94), w('ring', 'Ulnar half of ring finger', 'نصف البنصر من جهة الخنصر', 60, 99), w('little', 'Little finger', 'الخنصر', 65, 100)]},
    ],
    schematic: true, reviewed: false,
  },
  brachialPlexusAnterior: {
    id: 'brachialPlexusAnterior', view: 'anterior', region: 'neck → shoulder, anterior view', ar: 'الضفيرة العضدية والجذور العنقية', en: 'Cervical roots / brachial plexus',
    basis: 'Anterior rami of C5–C8 and T1 leave the cervical spine through the intervertebral foramina, pass between the anterior and middle scalenes as upper/middle/lower trunks, cross behind the clavicle as divisions and form the lateral, posterior and medial cords in the axilla.',
    trunk: [
      w('foramina', 'C5–T1 roots leaving the intervertebral foramina', 'خروج الجذور من الفقرات العنقية', 50, 6, true),
      w('scalenes', 'Trunks between anterior and middle scalenes', 'بين عضلات الرقبة الجانبية العميقة', 46, 22, true),
      w('clavicle', 'Divisions behind the clavicle', 'خلف الترقوة', 38, 40),
      w('axilla', 'Cords around the axillary artery', 'الحبال حول الشريان الإبطي', 28, 58),
    ],
    branches: [
      {id: 'toArm', en: 'Peripheral nerves into the arm (musculocutaneous, median, ulnar, radial)', ar: 'الأعصاب الطرفية نحو الذراع', points: [w('armBranch', 'Upper arm', 'العضد', 24, 74), w('forearmBranch', 'Forearm', 'الساعد', 20, 92)]},
    ],
    schematic: true, reviewed: false,
  },
};

/** All waypoints of a branch with the shared trunk's last point as its origin (so the drawn branch starts exactly where the trunk ends). */
export const branchPoints = (route: NerveRoute, branchId: string): NerveWaypoint[] => {
  const b = route.branches.find((x) => x.id === branchId);
  if (!b) throw new Error(`nerve route ${route.id}: no branch "${branchId}"`);
  return [route.trunk[route.trunk.length - 1], ...b.points];
};
/** Left-limb version: mirror x about the box centre. */
export const mirrorPoint = <T extends {x: number}>(p: T, side: 'left' | 'right'): T => (side === 'left' ? {...p, x: 100 - p.x} : p);
/** Maps a route point from the 0–100 unit box into a screen rectangle. */
export const toRect = (p: {x: number; y: number}, r: {x: number; y: number; w: number; h: number}) => ({x: r.x + (p.x / 100) * r.w, y: r.y + (p.y / 100) * r.h});
