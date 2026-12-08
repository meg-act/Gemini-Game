import * as THREE from 'three';

/**
 * JR常磐線（快速線 JJ）日暮里 (JJ02) 〜 北千住 (JJ05) 〜 松戸 (JJ06) 実寸 15,700m 路線・配線データ
 *
 * 実物配線準拠:
 *   - 日暮里   (JJ02,     0m): 島式3・4番線ホーム（下り4番線＝右側ホーム、左側に在来線8線＋東北新幹線、右上に京成高架）
 *   - 三河島   (JJ03,  1200m): 島式1・2番線高架ホーム（下り1番線＝右側ホーム）
 *   - 南千住   (JJ04,  3400m): 島式1・2番線高架ホーム（下り1番線＝右側ホーム）
 *   - 北千住   (JJ05,  5200m): 都内JR唯一の2面3線（左側＝1番線単式ホーム、中央+4.25m＝2番線中線待避線、右＝2・3番線島式）
 *   - 荒川橋梁 (5680..6160m): 荒川放水路・綾瀬川を渡る全長480m・6連鋼下路ワーレントラス橋梁
 *   - 綾瀬〜金町 複々線区間 (6420..12220m): 左側（北側）に千代田線直通・常磐緩行線（JL19綾瀬・JL20亀有・JL21金町）が並走、快速は最高120km/h快走！
 *   - 金町立体交差 (12220..12780m): 常磐緩行線複線が高架橋で快速線の上空(+7.4m)を跨ぎ、左（北側）から右（南側）へ入替！
 *   - 江戸川橋梁 (13260..13680m): 東京都葛飾区から千葉県松戸市へ渡る全長420m・5連鋼下路ワーレントラス橋梁
 *   - 松戸車両センター (14420..15080m): 左手（西側）に広がる常磐緩行線E233系2000番台等の電留線群
 *   - 松戸     (JJ06, 15700m): 下り1番線（進行方向「右側」に1・2番線島式ホーム）＋2番線中線＋3番線上り本線＋4〜6番線緩行線＋右端に京成松戸線（新京成）＆アトレ松戸橋上駅舎
 */

export const ROUTE_START_BUFFER = -240;
export const ROUTE_END_BUFFER = 16020;
export const ROUTE_TOTAL_LENGTH = 15700;
export const TRACK_GAUGE = 1.067;
export const TRACK_SEPARATION = 3.8;

export const STATIONS = [
  {
    id: 'nippori',
    code: 'JJ 02',
    nameKanji: '日暮里',
    nameKana: 'にっぽり',
    nameEn: 'Nippori',
    prevName: '上野',
    nextName: '三河島',
    trackLabel: '4番線 常磐線（快速）松戸・取手・水戸方面',
    transferText: '山手線・京浜東北線・京成線・日暮里-舎人ライナー',
    stopDistance: 0,
    platformStart: -218,
    platformEnd: 24,
    platformSide: 'right',
    stopRapid: true,
    stopSpecialRapid: true,
    roofRatio: 0.92,
  },
  {
    id: 'mikawashima',
    code: 'JJ 03',
    nameKanji: '三河島',
    nameKana: 'みかわしま',
    nameEn: 'Mikawashima',
    prevName: '日暮里',
    nextName: '南千住',
    trackLabel: '1番線 常磐線（快速）松戸・柏・取手方面',
    transferText: '出口 荒川仲町通り・尾竹橋通り方面',
    stopDistance: 1200,
    platformStart: 982,
    platformEnd: 1220,
    platformSide: 'right',
    stopRapid: true,
    stopSpecialRapid: false,
    roofRatio: 0.80,
  },
  {
    id: 'minamisenju',
    code: 'JJ 04',
    nameKanji: '南千住',
    nameKana: 'みなみせんじゅ',
    nameEn: 'Minami-Senju',
    prevName: '三河島',
    nextName: '北千住',
    trackLabel: '1番線 常磐線（快速）北千住・松戸・取手方面',
    transferText: '日比谷線・つくばエクスプレス線・東口(汐入)',
    stopDistance: 3400,
    platformStart: 3182,
    platformEnd: 3420,
    platformSide: 'right',
    stopRapid: true,
    stopSpecialRapid: false,
    roofRatio: 0.84,
  },
  {
    id: 'kitasenju',
    code: 'JJ 05',
    nameKanji: '北千住',
    nameKana: 'きたせんじゅ',
    nameEn: 'Kita-Senju',
    prevName: '南千住',
    nextName: '松戸',
    trackLabel: '1番線 常磐線（快速）松戸・柏・取手・水戸方面',
    transferText: '千代田線・日比谷線・東武スカイツリーライン・TX線',
    stopDistance: 5200,
    platformStart: 4955,
    platformEnd: 5230,
    platformSide: 'left', // 下り1番線は進行方向「左側」の単式ホーム！右隣に2番線中線＋2・3番線島式ホーム！
    hasCenterSiding: true,
    stopRapid: true,
    stopSpecialRapid: true,
    roofRatio: 0.98,
  },
  {
    id: 'matsudo',
    code: 'JJ 06',
    nameKanji: '松戸',
    nameKana: 'まつど',
    nameEn: 'Matsudo',
    prevName: '北千住',
    nextName: '柏',
    trackLabel: '1番線 常磐線（快速）柏・取手・土浦・水戸方面',
    transferText: '常磐線（各駅停車）4〜6番線・京成松戸線（新京成）7・8番線',
    stopDistance: 15700,
    platformStart: 15455,
    platformEnd: 15730,
    platformSide: 'right', // 実物通り：下り1番線は進行方向「右側」が1・2番線島式ホーム！
    hasCenterSiding: true,
    rightEdgeTrackOffset: 9.6,
    stopRapid: true,
    stopSpecialRapid: true,
    roofRatio: 0.94,
  },
];

/**
 * 北千住〜松戸間で常磐線（快速・特別快速）が120km/hで高速通過する常磐緩行線（JL）3駅
 */
export const LOCAL_PASSING_STATIONS = [
  {
    id: 'ayase',
    code: 'JL 19',
    nameKanji: '綾瀬',
    nameKana: 'あやせ',
    nameEn: 'Ayase',
    prevName: '北千住',
    nextName: '亀有',
    centerD: 7700,
    platformStart: 7585,
    platformEnd: 7815,
  },
  {
    id: 'kameari',
    code: 'JL 20',
    nameKanji: '亀有',
    nameKana: 'かめあり',
    nameEn: 'Kameari',
    prevName: '綾瀬',
    nextName: '金町',
    centerD: 9900,
    platformStart: 9785,
    platformEnd: 10015,
  },
  {
    id: 'kanamachi',
    code: 'JL 21',
    nameKanji: '金町',
    nameKana: 'かなまち',
    nameEn: 'Kanamachi',
    prevName: '亀有',
    nextName: '松戸',
    centerD: 11800,
    platformStart: 11685,
    platformEnd: 11915,
  },
];

/**
 * 路線上の4大河川橋梁（鋼下路ワーレントラス区間）定義
 */
export const RIVER_BRIDGES = [
  { id: 'sumida', name: '隅田川橋梁', start: 3945, end: 4190, spans: 3, waterWidth: 225, color: 0x56806c },
  { id: 'arakawa', name: '荒川・綾瀬川橋梁', start: 5680, end: 6160, spans: 6, waterWidth: 460, color: 0x4c7c8e },
  { id: 'nakagawa', name: '中川橋梁', start: 10820, end: 11000, spans: 2, waterWidth: 165, color: 0x6a7d5c },
  { id: 'edogawa', name: '江戸川橋梁', start: 13260, end: 13680, spans: 5, waterWidth: 400, color: 0x8c4c3e },
];

export function isOnAnyRiverBridge(d, margin = 0) {
  for (let i = 0; i < RIVER_BRIDGES.length; i++) {
    const b = RIVER_BRIDGES[i];
    if (d >= b.start - margin && d <= b.end + margin) return true;
  }
  return false;
}

export const SPEED_LIMITS = [
  { start: -250, end: 160, limit: 55, label: '日暮里構内分岐' },
  { start: 160, end: 980, limit: 60, label: '三河島大カーブ R300' },
  { start: 980, end: 1380, limit: 75, label: '三河島構内' },
  { start: 1380, end: 3820, limit: 95, label: '高架直線区間' },
  { start: 3820, end: 4320, limit: 85, label: '隅田川橋梁' },
  { start: 4320, end: 4850, limit: 75, label: '千住関屋カーブ' },
  { start: 4850, end: 5380, limit: 45, label: '北千住構内分岐' },
  { start: 5380, end: 5660, limit: 75, label: '北千住北側アプローチ' },
  { start: 5660, end: 6220, limit: 95, label: '荒川・綾瀬川橋梁' },
  { start: 6220, end: 6580, limit: 105, label: '小菅交差・複々線合流' },
  { start: 6580, end: 12120, limit: 120, label: '綾瀬〜金町 複々線快走区間' },
  { start: 12120, end: 12860, limit: 110, label: '金町立体交差区間' },
  { start: 12860, end: 13740, limit: 120, label: '江戸川橋梁・県境快走区間' },
  { start: 13740, end: 14420, limit: 95, label: '松戸アプローチ曲線' },
  { start: 14420, end: 15220, limit: 85, label: '松戸車両センター脇' },
  { start: 15220, end: 16050, limit: 60, label: '松戸進入分岐' },
];

export const TRACK_ZONES = [
  { start: -250, end: 160, type: 'turnout', label: '日暮里駅構内' },
  { start: 160, end: 980, type: 'sharp_curve', label: '日暮里〜三河島 急曲線' },
  { start: 980, end: 2350, type: 'viaduct_ballast', label: '三河島高架' },
  { start: 2350, end: 3250, type: 'freight_yard', label: '隅田川貨物駅並走区間' },
  { start: 3250, end: 3940, type: 'viaduct_ballast', label: '南千住高架' },
  { start: 3940, end: 4195, type: 'truss_bridge', label: '隅田川橋梁（鋼トラス）' },
  { start: 4195, end: 4840, type: 'viaduct_ballast', label: '千住関屋高架（京成線跨線）' },
  { start: 4840, end: 5380, type: 'turnout', label: '北千住駅構内' },
  { start: 5380, end: 5675, type: 'viaduct_ballast', label: '北千住〜荒川盛土高架' },
  { start: 5675, end: 6165, type: 'truss_bridge', label: '荒川・綾瀬川橋梁（6連鋼トラス）' },
  { start: 6165, end: 7450, type: 'viaduct_ballast', label: '小菅・綾瀬アプローチ複々線' },
  { start: 7450, end: 9650, type: 'viaduct_ballast', label: '綾瀬〜亀有 複々線120km/h高架' },
  { start: 9650, end: 10815, type: 'viaduct_ballast', label: '亀有高架（環七通り交差）' },
  { start: 10815, end: 11005, type: 'truss_bridge', label: '中川橋梁（鋼トラス）' },
  { start: 11005, end: 12150, type: 'viaduct_ballast', label: '金町複々線・新金貨物線並走' },
  { start: 12150, end: 12850, type: 'viaduct_ballast', label: '金町立体交差（緩行線跨線橋）' },
  { start: 12850, end: 13255, type: 'viaduct_ballast', label: '江戸川堤防アプローチ' },
  { start: 13255, end: 13685, type: 'truss_bridge', label: '江戸川橋梁（都県境5連鋼トラス）' },
  { start: 13685, end: 14400, type: 'viaduct_ballast', label: '松戸古ヶ崎築堤区間' },
  { start: 14400, end: 15220, type: 'freight_yard', label: '松戸車両センター並走区間' },
  { start: 15220, end: 16050, type: 'turnout', label: '松戸駅構内' },
];

export const LANDMARKS = {
  keiseiNipporiOverpass: 95,
  toneriLinerOverpass: 35,
  greatCurveCenter: 560,
  tabataFreightMerge: 1480,
  sumidaFreightYardStart: 2380,
  sumidaFreightYardEnd: 3180,
  senjuGasHolders: 2680,
  sumidaBridgeStart: 3945,
  sumidaBridgeEnd: 4190,
  keiseiSekiyaUnderpass: 4380,
  kitasenjuTurnoutStart: 4810,
  kitasenjuTurnoutEnd: 5360,
  arakawaBridgeStart: 5680,
  arakawaBridgeEnd: 6160,
  kosugeTobuC2Overpass: 6330,
  localPortalStart: 6420,
  ayaseStationCenter: 7700,
  kameariStationCenter: 9900,
  nakagawaBridgeStart: 10820,
  nakagawaBridgeEnd: 11000,
  kanamachiStationCenter: 11800,
  kanamachiFlyoverCenter: 12500,
  edogawaBridgeStart: 13260,
  edogawaBridgeEnd: 13680,
  matsudoDepotStart: 14420,
  matsudoDepotEnd: 15080,
  matsudoTurnoutStart: 15260,
  matsudoTurnoutEnd: 15880,
};

const WORLD_UP = new THREE.Vector3(0, 1, 0);

function smoothstep(a, b, x) {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

function headingAtDistance(d) {
  let h = -30;
  h += 106 * smoothstep(160, 960, d);      // 日暮里(-30°) -> 三河島大カーブ(+76°)
  h -= 58 * smoothstep(1350, 2280, d);     // -> 隅田川貨物駅・南千住(+18°)
  h -= 8 * smoothstep(3480, 3880, d);      // -> 隅田川橋梁(+10°)
  h -= 8 * smoothstep(4260, 4820, d);      // -> 北千住ターミナル(+2°)
  // --- 北千住 (5200m) ▸ 松戸 (15700m) 実地形準拠線形 ---
  h += 44 * smoothstep(5360, 6240, d);     // -> 荒川橋梁・小菅(+46° 北東)
  h += 24 * smoothstep(6520, 7480, d);     // -> 綾瀬・亀有複々線高架(+70° 東北東)
  h += 6 * smoothstep(8600, 9650, d);      // -> 亀有駅前(+76°)
  h -= 24 * smoothstep(10150, 11450, d);   // -> 中川橋梁・金町(+52° 北東)
  h -= 6 * smoothstep(12200, 13100, d);    // -> 江戸川橋梁(+46°)
  h -= 34 * smoothstep(13720, 14550, d);   // -> 千葉県松戸車両センター脇カーブ(+12° 北北東)
  h -= 4 * smoothstep(14950, 15420, d);    // -> 松戸駅構内直線(+8°)
  return (h * Math.PI) / 180;
}

function elevationAtDistance(d) {
  let y = 5.2;
  y += 3.0 * smoothstep(80, 750, d);       // 日暮里掘割地平(5.2m) -> 三河島高架(8.2m)
  y += 0.6 * smoothstep(1500, 2200, d);    // -> 8.8m
  y += 2.6 * smoothstep(3450, 3920, d);    // -> 隅田川橋梁(11.4m)
  y -= 4.6 * smoothstep(4350, 4920, d);    // -> 北千住1階ホーム(6.8m)
  // --- 北千住 (5200m) ▸ 松戸 (15700m) 縦断勾配 ---
  y += 5.0 * smoothstep(5310, 5660, d);    // -> 荒川放水路・綾瀬川トラス橋梁(11.8m)
  y -= 2.6 * smoothstep(6180, 6650, d);    // -> 綾瀬・亀有 連続複々線高架橋(9.2m)
  y += 1.8 * smoothstep(10480, 10800, d);  // -> 中川橋梁(11.0m)
  y -= 2.2 * smoothstep(11020, 11450, d);  // -> 金町駅付近高架・盛土(8.8m)
  y -= 2.4 * smoothstep(12040, 12440, d);  // -> 金町立体交差（緩行線跨線橋アンダークロス: 6.4m）
  y += 5.2 * smoothstep(12840, 13240, d);  // -> 江戸川スーパー堤防＆5連トラス橋梁(11.6m)
  y -= 5.4 * smoothstep(13700, 14360, d);  // -> 松戸車両センター・松戸駅地平ホーム(6.2m)
  return y;
}

export class RouteGeometry {
  constructor() {
    this.minD = ROUTE_START_BUFFER;
    this.maxD = ROUTE_END_BUFFER;
    this.count = this.maxD - this.minD + 1;

    this.positions = new Array(this.count);
    this.tangents = new Array(this.count);
    this.rights = new Array(this.count);
    this.ups = new Array(this.count);
    this.cants = new Float32Array(this.count);
    this.curvatures = new Float32Array(this.count);
    this.gradients = new Float32Array(this.count);

    this._buildTable();
  }

  _buildTable() {
    const rawPos = new Array(this.count);
    let x = 0;
    let z = 0;

    for (let i = 0; i < this.count; i++) {
      const d = this.minD + i;
      const y = elevationAtDistance(d);
      rawPos[i] = new THREE.Vector3(x, y, z);

      const yawMid = headingAtDistance(d + 0.5);
      x += Math.sin(yawMid) * 1.0;
      z += -Math.cos(yawMid) * 1.0;
    }

    const zeroIdx = -this.minD;
    const originOffset = new THREE.Vector3(rawPos[zeroIdx].x, 0, rawPos[zeroIdx].z);
    for (let i = 0; i < this.count; i++) {
      rawPos[i].sub(originOffset);
      this.positions[i] = rawPos[i];
    }

    for (let i = 0; i < this.count; i++) {
      const prev = this.positions[Math.max(0, i - 1)];
      const next = this.positions[Math.min(this.count - 1, i + 1)];
      const tangent = new THREE.Vector3().subVectors(next, prev).normalize();
      this.tangents[i] = tangent;
      this.gradients[i] = tangent.y * 1000;

      const d = this.minD + i;
      const yaw1 = headingAtDistance(d - 2);
      const yaw2 = headingAtDistance(d + 2);
      const curvature = (yaw2 - yaw1) / 4.0;
      this.curvatures[i] = curvature;

      const maxCantRad = THREE.MathUtils.degToRad(5.6);
      const targetCant = THREE.MathUtils.clamp(curvature * 31.0, -maxCantRad, maxCantRad);
      this.cants[i] = targetCant;

      const horizRight = new THREE.Vector3().crossVectors(tangent, WORLD_UP).normalize();
      const normalUp = new THREE.Vector3().crossVectors(horizRight, tangent).normalize();

      const cosC = Math.cos(targetCant);
      const sinC = Math.sin(targetCant);

      this.rights[i] = new THREE.Vector3()
        .addScaledVector(horizRight, cosC)
        .addScaledVector(normalUp, -sinC)
        .normalize();

      this.ups[i] = new THREE.Vector3()
        .addScaledVector(horizRight, sinC)
        .addScaledVector(normalUp, cosC)
        .normalize();
    }
  }

  getFrameAt(d, target = null) {
    const clamped = Math.max(this.minD, Math.min(this.maxD - 1.001, d));
    const fIdx = clamped - this.minD;
    const i0 = Math.floor(fIdx);
    const i1 = Math.min(this.count - 1, i0 + 1);
    const alpha = fIdx - i0;

    const out = target || {
      position: new THREE.Vector3(),
      tangent: new THREE.Vector3(),
      right: new THREE.Vector3(),
      up: new THREE.Vector3(),
      cant: 0,
      curvature: 0,
      gradient: 0,
    };

    out.position.lerpVectors(this.positions[i0], this.positions[i1], alpha);
    out.tangent.lerpVectors(this.tangents[i0], this.tangents[i1], alpha).normalize();
    out.right.lerpVectors(this.rights[i0], this.rights[i1], alpha).normalize();
    out.up.lerpVectors(this.ups[i0], this.ups[i1], alpha).normalize();
    out.cant = THREE.MathUtils.lerp(this.cants[i0], this.cants[i1], alpha);
    out.curvature = THREE.MathUtils.lerp(this.curvatures[i0], this.curvatures[i1], alpha);
    out.gradient = THREE.MathUtils.lerp(this.gradients[i0], this.gradients[i1], alpha);

    return out;
  }

  /**
   * 上り本線（常磐線上り：日暮里3番線・三河島2番線・南千住2番線・北千住3番線）の横オフセット (m)
   * 実物配線準拠:
   *   - 日暮里(-240..+185m): 3・4番線島式ホームを挟むため +9.6m -> 発車後に +3.8m へ収束！
   *   - 三河島(820..1380m) & 南千住(3020..3580m): 島式ホームを挟むため +9.6m へ拡幅！
   *   - 北千住(4700..5500m): 2番線中線(+4.3m)と2・3番線島式ホーム(+5.9..+12.3m)を挟むため +14.0m へ拡幅！
   */
  getUpTrackOffset(d) {
    const bell = (start, pStart, pEnd, end) => {
      if (d <= start || d >= end) return 0;
      if (d >= pStart && d <= pEnd) return 1;
      if (d < pStart) return smoothstep(start, pStart, d);
      return 1.0 - smoothstep(pEnd, end, d);
    };

    // 日暮里3・4番線島式ホーム拡幅 (+5.8m -> 計 9.6m)
    const widenNippori = (1.0 - smoothstep(32, 185, d)) * 5.8;
    // 三河島・南千住 島式ホーム拡幅 (+5.8m -> 計 9.6m)
    const widenMikawashima = bell(825, 965, 1235, 1375) * 5.8;
    const widenMinamiSenju = bell(3025, 3165, 3435, 3575) * 5.8;
    // 北千住 2面3線（中線＋島式ホーム）拡幅 (+10.2m -> 計 14.0m)
    const widenKitaSenju = bell(4680, 4890, 5265, 5475) * 10.2;
    // 松戸 1〜3番線（1・2番線島式ホーム＋2番線中線＋3番線上り本線）拡幅 (+10.2m -> 計 14.0m)
    const widenMatsudo = bell(15160, 15390, 15765, 15965) * 10.2;

    return (
      TRACK_SEPARATION +
      widenNippori +
      widenMikawashima +
      widenMinamiSenju +
      widenKitaSenju +
      widenMatsudo
    );
  }

  getUpTrackPositionAt(d) {
    const down = this.getFrameAt(d);
    const horizRight = new THREE.Vector3().crossVectors(down.tangent, WORLD_UP).normalize();
    const offset = this.getUpTrackOffset(d);
    return down.position.clone().addScaledVector(horizRight, offset);
  }

  getUpTrackFrameAt(d) {
    const position = this.getUpTrackPositionAt(d);
    const offset = this.getUpTrackOffset(d);
    const down = this.getFrameAt(d);

    // 島式ホーム拡幅などのS字カーブに追従する「実際の上り線路接線」を中央差分で算出！
    const eps = 0.6;
    const pPrev = this.getUpTrackPositionAt(d - eps);
    const pNext = this.getUpTrackPositionAt(d + eps);
    const trueForward = pNext.sub(pPrev);
    if (trueForward.lengthSq() < 1e-8) {
      trueForward.copy(down.tangent);
    } else {
      trueForward.normalize();
    }
    const horizRight = new THREE.Vector3().crossVectors(trueForward, WORLD_UP).normalize();
    const trueUp = new THREE.Vector3().crossVectors(horizRight, trueForward).normalize();

    return {
      position,
      tangent: trueForward.clone().negate(),
      forwardAlongRoute: trueForward,
      right: horizRight,
      up: trueUp,
      horizRight,
      offset,
    };
  }

  /**
   * 北千住駅 2番線（上下共用 中線・待避線：d = 4810m .. 5360m）の座標フレーム
   * 4810m で下り1番線(0.0m)から右へ分岐して +4.25m へ達し、5250..5360m で再び本線側へ収束
   */
  getKitaSenjuMiddleTrackOffset(d) {
    if (d < LANDMARKS.kitasenjuTurnoutStart || d > LANDMARKS.kitasenjuTurnoutEnd) {
      return null;
    }
    if (d < 4935) {
      return smoothstep(LANDMARKS.kitasenjuTurnoutStart, 4935, d) * 4.25;
    }
    if (d > 5245) {
      return (1.0 - smoothstep(5245, LANDMARKS.kitasenjuTurnoutEnd, d)) * 4.25;
    }
    return 4.25;
  }

  /**
   * 松戸駅 2番線（快速待避・中線：d = 15260m .. 15880m）の横オフセット (m)
   * 1・2番線島式ホーム(+1.62..+7.98m)のすぐ右外側 +9.60m を走り、前後で下り1番線(0.0m)/上り3番線へ接続
   */
  getMatsudoMiddleTrackOffset(d) {
    if (d < LANDMARKS.matsudoTurnoutStart || d > LANDMARKS.matsudoTurnoutEnd) {
      return null;
    }
    if (d < 15425) {
      return smoothstep(LANDMARKS.matsudoTurnoutStart, 15425, d) * 9.6;
    }
    if (d > 15755) {
      return (1.0 - smoothstep(15755, LANDMARKS.matsudoTurnoutEnd, d)) * 9.6;
    }
    return 9.6;
  }

  /**
   * 常磐緩行線（各駅停車 JL・千代田線直通 E233系2000番台）複線の横オフセット＆相対高さ
   *   trackIdx = 0 : 緩行線 下り（我孫子・取手方面）
   *   trackIdx = 1 : 緩行線 上り（北千住・代々木上原方面）
   * 実物配線準拠:
   *   - d = 6400..6840m : 千代田線地下トンネル抗口から左側（北側）高架へ駆け上がるU字アプローチ
   *   - d = 6840..12200m: 快速線の左側（-7.0m / -10.8m、綾瀬・亀有・金町では島式ホームを挟み -7.0m / -15.8m）を並走
   *   - d = 12060..12940m: 金町立体交差！緩行線複線が +7.45m のコンクリート高架橋で快速線の上空を左→右へオーバークロス！
   *   - d = 12940..16020m: 快速線の右側（南側：江戸川橋梁 +9.6m / +13.4m → 松戸駅4〜6番線 +21.3m / +30.1m）を並走
   */
  getJobanLocalLateralAndY(d, trackIdx = 0) {
    if (d < 6400) return null;

    const bell = (start, pStart, pEnd, end) => {
      if (d <= start || d >= end) return 0;
      if (d >= pStart && d <= pEnd) return 1;
      if (d < pStart) return smoothstep(start, pStart, d);
      return 1.0 - smoothstep(pEnd, end, d);
    };

    // 綾瀬・亀有・金町の緩行線島式ホーム拡幅（trackIdx=1 のみ外側へ -5.0m 拡幅）
    let leftIslandWiden = 0;
    for (let i = 0; i < LOCAL_PASSING_STATIONS.length; i++) {
      const st = LOCAL_PASSING_STATIONS[i];
      leftIslandWiden += bell(
        st.platformStart - 135,
        st.platformStart - 12,
        st.platformEnd + 12,
        st.platformEnd + 135
      );
    }

    const leftLat = trackIdx === 0 ? -7.0 : -10.8 - leftIslandWiden * 5.0;

    // 松戸側の右側（南側）オフセット（松戸構内では上り3番線拡幅と連動し、緩行線島式ホームも拡幅）
    const upOff = this.getUpTrackOffset(d);
    const matsudoLocalIsland = bell(15220, 15435, 15750, 15920) * 5.0;
    const rightBase0 = 9.6 + Math.max(0, upOff - TRACK_SEPARATION) * 1.15;
    const rightLat = trackIdx === 0 ? rightBase0 : rightBase0 + 3.8 + matsudoLocalIsland;

    const crossT = smoothstep(12280, 12720, d);
    const lat = THREE.MathUtils.lerp(leftLat, rightLat, crossT);

    // 相対高さ: 6420..6840m 地下トンネルアプローチ + 12060..12940m 金町オーバークロス跨線橋 (+7.45m)
    let offY = 0;
    if (d < 6840) {
      offY = -5.2 * (1.0 - smoothstep(6420, 6840, d));
    } else if (d > 12060 && d < 12940) {
      const flyUp = smoothstep(12060, 12360, d);
      const flyDown = 1.0 - smoothstep(12640, 12940, d);
      offY = 7.45 * Math.min(flyUp, flyDown);
    }

    return { lat, offY, crossT };
  }

  getJobanLocalTrackPoint(d, trackIdx = 0) {
    const info = this.getJobanLocalLateralAndY(d, trackIdx);
    if (!info) return null;

    const samplePos = (sd) => {
      const clamped = Math.max(6400, Math.min(this.maxD - 1.01, sd));
      const f = this.getFrameAt(clamped);
      const hr = new THREE.Vector3().crossVectors(f.tangent, WORLD_UP).normalize();
      const inf = this.getJobanLocalLateralAndY(clamped, trackIdx) || info;
      return f.position.clone().addScaledVector(hr, inf.lat).addScaledVector(WORLD_UP, inf.offY);
    };

    const position = samplePos(d);
    const pPrev = samplePos(d - 0.8);
    const pNext = samplePos(d + 0.8);
    const tangent = pNext.sub(pPrev);
    if (tangent.lengthSq() < 1e-8) {
      tangent.copy(this.getFrameAt(d).tangent);
    } else {
      tangent.normalize();
    }
    const right = new THREE.Vector3().crossVectors(tangent, WORLD_UP).normalize();
    const up = new THREE.Vector3().crossVectors(right, tangent).normalize();

    return { position, tangent, right, up, lat: info.lat, offsetY: info.offY };
  }

  getSpeedLimitAt(d) {
    for (let i = 0; i < SPEED_LIMITS.length; i++) {
      const s = SPEED_LIMITS[i];
      if (d >= s.start && d < s.end) return s;
    }
    return SPEED_LIMITS[SPEED_LIMITS.length - 1];
  }

  getTrackZoneAt(d) {
    for (let i = 0; i < TRACK_ZONES.length; i++) {
      const z = TRACK_ZONES[i];
      if (d >= z.start && d < z.end) return z;
    }
    return TRACK_ZONES[0];
  }

  /**
   * 日暮里駅西側に並走し、西日暮里・田端・尾久方面へ直進分岐していく在来線8線（東北本線4線＋京浜東北・山手4線）座標
   */
  getNipporiParallelPoint(d, lateralOffset) {
    if (!this._nipporiRefReady) {
      const nipRef = this.getFrameAt(20);
      this._nipporiBasePos = nipRef.position.clone();
      this._nipporiStraightDir = nipRef.tangent.clone();
      this._nipporiStraightDir.y = 0.002;
      this._nipporiStraightDir.normalize();
      this._nipporiHorizRight = new THREE.Vector3()
        .crossVectors(this._nipporiStraightDir, WORLD_UP)
        .normalize();
      this._nipporiRefReady = true;
    }

    if (d <= 20) {
      const f = this.getFrameAt(d);
      const r = new THREE.Vector3().crossVectors(f.tangent, WORLD_UP).normalize();
      return {
        position: f.position.clone().addScaledVector(r, lateralOffset),
        tangent: f.tangent.clone(),
        right: r,
        up: WORLD_UP,
      };
    }

    const distFrom20 = d - 20;
    const pos = this._nipporiBasePos
      .clone()
      .addScaledVector(this._nipporiStraightDir, distFrom20)
      .addScaledVector(this._nipporiHorizRight, lateralOffset);
    return {
      position: pos,
      tangent: this._nipporiStraightDir.clone(),
      right: this._nipporiHorizRight.clone(),
      up: WORLD_UP,
    };
  }

  /**
   * 東北新幹線（日暮里 第1上野トンネル抗口 d=+28m -> U字擁壁急勾配アプローチ -> 高架橋 d=+240m..+460m）の相対高さ (m)
   */
  getNipporiShinkansenOffsetY(d) {
    if (d <= 28) return -4.55;
    if (d >= 240) return 6.80;
    return -4.55 + 11.35 * smoothstep(28, 240, d);
  }

  /**
   * 東北新幹線の3D座標・勾配ピッチ付き接線フレームを取得
   */
  getNipporiShinkansenPoint(d, lateralOffset) {
    const base = this.getNipporiParallelPoint(d, lateralOffset);
    const offY = this.getNipporiShinkansenOffsetY(d);
    const slope =
      (this.getNipporiShinkansenOffsetY(d + 1.0) - this.getNipporiShinkansenOffsetY(d - 1.0)) * 0.5;

    const position = base.position.clone().addScaledVector(WORLD_UP, offY);
    const tangent = base.tangent.clone();
    tangent.y += slope;
    tangent.normalize();
    const right = base.right.clone();
    const up = new THREE.Vector3().crossVectors(right, tangent).normalize();

    return { position, tangent, right, up, offsetY: offY };
  }
}

// 日暮里コリドー 在来線並走8線（東から順に：東北本線・高崎線・尾久回送線 4線 ＋ 京浜東北・山手線方向別複々線 4線）
export const NIPPORI_TOHOKU_TRACKS = [-4.6, -8.4, -12.8, -16.6];
export const NIPPORI_KEIHIN_YAMANOTE_TRACKS = [-32.2, -40.8, -45.0, -53.6]; // 9番線, 10番線, 11番線, 12番線
export const NIPPORI_SURFACE_TRACKS = [
  ...NIPPORI_TOHOKU_TRACKS,
  ...NIPPORI_KEIHIN_YAMANOTE_TRACKS,
];
export const NIPPORI_SHINKANSEN_TRACKS = [-22.2, -26.4]; // 東北新幹線上り, 東北新幹線下り
export const SHINKANSEN_GAUGE = 1.435;

