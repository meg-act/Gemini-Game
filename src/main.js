import * as THREE from 'three';
import { RouteGeometry, STATIONS } from './world/routeData.js';
import {
  createBallastTextures,
  createConcreteTextures,
  createPlatformSurfaceTexture,
  createBuildingFacadeVariants,
  createWaterNormalTexture,
  createUrbanStreetGridTexture,
  createArterialRoadTexture,
} from './world/textures.js';
import { AtmosphereAndPost } from './world/skyAndPost.js';
import { TrackSystem } from './world/trackBuilder.js';
import { ScenerySystem } from './world/sceneryBuilder.js';
import { TrainPhysics, NOTCH_STEPS, NEUTRAL_INDEX } from './train/physics.js';
import { DriverCabView } from './train/cabView.js';
import { TrainSoundEngine } from './audio/soundEngine.js';
import { AnnouncementAndCalloutSystem } from './audio/announcements.js';
import { drawDriverMeterScreen } from './ui/meterRenderer.js';
import {
  DenGoControllerManager,
  CONTROLLER_PROFILES,
  BRAKE_CURVE_MODES,
  BUTTON_ACTIONS,
} from './input/dengoController.js';

// --- DOM 要素参照 ---
const canvas = document.getElementById('sim-canvas');
const startOverlay = document.getElementById('start-overlay');
const btnStartDrive = document.getElementById('btn-start-drive');
const hudLayer = document.getElementById('hud-layer');
const btnRestoreHud = document.getElementById('btn-restore-hud');
const statusToast = document.getElementById('status-toast');
const commsCaption = document.getElementById('comms-caption');

const dengoTransition = document.getElementById('dengo-transition');
const dengoWipeTitle = document.getElementById('dengo-wipe-title');
const dengoWipeSub = document.getElementById('dengo-wipe-sub');
const homeJjBadge = document.getElementById('home-jj-badge');
const homeTrainDesignation = document.getElementById('home-train-designation');
const homeCamSelect = document.getElementById('home-cam-select');
const btnTitleStart = document.getElementById('btn-title-start');
const btnTitleQuickFree = document.getElementById('btn-title-quick-free');
const btnTitleQuickCtrl = document.getElementById('btn-title-quick-ctrl');
const btnDengoBack = document.getElementById('btn-dengo-back');
const dengoPageKicker = document.getElementById('dengo-page-kicker');
const dengoPageHeading = document.getElementById('dengo-page-heading');
const dengoStepNav = document.getElementById('dengo-step-nav');
const menuPreviewKicker = document.getElementById('menu-preview-kicker');
const menuPreviewTitle = document.getElementById('menu-preview-title');
const menuPreviewDesc = document.getElementById('menu-preview-desc');
const menuCurrentSummary = document.getElementById('menu-current-summary');
const btnMenuSidecar = document.getElementById('btn-menu-sidecar');
const freerunLedNo = document.getElementById('freerun-led-no');
const freerunLedType = document.getElementById('freerun-led-type');
const freerunLedDest = document.getElementById('freerun-led-dest');
const freerunLedEn = document.getElementById('freerun-led-en');
const freerunSpecSection = document.getElementById('freerun-spec-section');
const freerunSpecEnv = document.getElementById('freerun-spec-env');
const freerunMasconSafety = document.getElementById('freerun-mascon-safety');
const missionListEl = document.getElementById('mission-list');
const missionDetailCode = document.getElementById('mission-detail-code');
const missionDetailTitle = document.getElementById('mission-detail-title');
const missionDetailTags = document.getElementById('mission-detail-tags');
const missionDetailDesc = document.getElementById('mission-detail-desc');
const missionDetailLimits = document.getElementById('mission-detail-limits');
const btnStartMission = document.getElementById('btn-start-mission');
const btnEditMissionFreerun = document.getElementById('btn-edit-mission-freerun');
const btnCtrlToFreerun = document.getElementById('btn-ctrl-to-freerun');

const startCtrlBadge = document.getElementById('start-ctrl-badge');
const btnOpenCtrlStart = document.getElementById('btn-open-ctrl-start');
const btnOpenCtrlHud = document.getElementById('btn-open-ctrl-hud');
const btnHomeResetZone = document.getElementById('btn-home-reset-zone');
const btnHomePopoutPanel = document.getElementById('btn-home-popout-panel');
const homeLiveNotchBadge = document.getElementById('home-live-notch-badge');
const homeLiveNotches = document.getElementById('home-live-notches');
const homeLiveButtons = document.getElementById('home-live-buttons');
const startStationSelect = document.getElementById('start-station-select');
const routeTagNippori = document.getElementById('route-tag-nippori');
const routeTagMikawashima = document.getElementById('route-tag-mikawashima');
const routeTagMinamisenju = document.getElementById('route-tag-minamisenju');
const routeTagKitasenju = document.getElementById('route-tag-kitasenju');
const homeRouteBrief = document.getElementById('home-route-brief');
const homeSceneCaptionText = document.getElementById('home-scene-caption-text');
const btnDockMascon = document.getElementById('btn-dock-mascon');
const homeDockNotch = document.getElementById('home-dock-notch');
const homeDockSummary = document.getElementById('home-dock-summary');
const btnPreviewHorn = document.getElementById('btn-preview-horn');
const btnPreviewElecHorn = document.getElementById('btn-preview-elec-horn');
const btnPreviewBuzzer = document.getElementById('btn-preview-buzzer');
const btnPreviewAts = document.getElementById('btn-preview-ats');
const btnReturnHome = document.getElementById('btn-return-home');

const controllerModal = document.getElementById('controller-modal');
const btnCloseCtrlModal = document.getElementById('btn-close-ctrl-modal');
const ctrlModalStatus = document.getElementById('ctrl-modal-status');
const btnCtrlResetZone = document.getElementById('btn-ctrl-reset-zone');
const btnCtrlSyncNow = document.getElementById('btn-ctrl-sync-now');
const btnCtrlWebHid = document.getElementById('btn-ctrl-webhid');
const ctrlProfileSelect = document.getElementById('ctrl-profile-select');
const ctrlBrakeCurveSelect = document.getElementById('ctrl-brake-curve-select');
const ctrlLiveNotchBadge = document.getElementById('ctrl-live-notch-badge');
const ctrlLiveNotches = document.getElementById('ctrl-live-notches');
const ctrlLiveButtons = document.getElementById('ctrl-live-buttons');
const ctrlRawDebug = document.getElementById('ctrl-raw-debug');
const ctrlCalIdle = document.getElementById('ctrl-cal-idle');
const ctrlCalWizard = document.getElementById('ctrl-cal-wizard');
const ctrlCalPrompt = document.getElementById('ctrl-cal-prompt');
const btnCalNotches = document.getElementById('btn-cal-notches');
const btnCalButtons = document.getElementById('btn-cal-buttons');
const btnCalReset = document.getElementById('btn-cal-reset');
const btnCalCapture = document.getElementById('btn-cal-capture');
const btnCalCancel = document.getElementById('btn-cal-cancel');
const ctrlRemapGrid = document.getElementById('ctrl-remap-grid');

const hudLineBadge = document.getElementById('hud-line-badge');
const hudZoneLabel = document.getElementById('hud-zone-label');
const hudJumpSelect = document.getElementById('hud-jump-select');
const hudAtmosphereSelect = document.getElementById('hud-atmosphere-select');
const btnToggleWeather = document.getElementById('btn-toggle-weather');
const btnToggleWiper = document.getElementById('btn-toggle-wiper');
const btnToggleBeam = document.getElementById('btn-toggle-beam');
const btnToggleWorld = document.getElementById('btn-toggle-world');
const btnToggleView = document.getElementById('btn-toggle-view');
const btnPopoutPanel = document.getElementById('btn-popout-panel');
const btnToggleMute = document.getElementById('btn-toggle-mute');
const btnToggleHud = document.getElementById('btn-toggle-hud');
const hudBottombar = document.getElementById('hud-bottombar');
const theWorldBanner = document.getElementById('the-world-banner');
const worldSpeedText = document.getElementById('world-speed-text');

const hudNotchText = document.getElementById('hud-notch-text');
const notchLadder = document.getElementById('notch-ladder');
const btnHorn = document.getElementById('btn-horn');
const btnMelody = document.getElementById('btn-melody');
const btnDoors = document.getElementById('btn-doors');

const hudNextStation = document.getElementById('hud-next-station');
const hudNextDist = document.getElementById('hud-next-dist');
const stopBarWrap = document.getElementById('stop-bar-wrap');
const stopBarMarker = document.getElementById('stop-bar-marker');
const hudSpeed = document.getElementById('hud-speed');
const hudLimit = document.getElementById('hud-limit');
const hudBc = document.getElementById('hud-bc');
const hudGrade = document.getElementById('hud-grade');

// --- Three.js レンダラー・シーン・カメラ初期化 ---
const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: false,
  powerPreference: 'high-performance',
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(
  60,
  window.innerWidth / window.innerHeight,
  0.12,
  4500
);

// --- PBR テクスチャ & 路線・風景・車両システム構築 ---
const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
const textures = {
  ballast: createBallastTextures(maxAniso),
  concrete: createConcreteTextures(maxAniso),
  platformTop: createPlatformSurfaceTexture(maxAniso),
  buildingFacades: createBuildingFacadeVariants(Math.min(4, maxAniso)),
  waterNormal: createWaterNormalTexture(),
  urbanGround: createUrbanStreetGridTexture(maxAniso),
  arterialRoad: createArterialRoadTexture(maxAniso),
};

const route = new RouteGeometry();
const atmosphere = new AtmosphereAndPost(renderer, scene, camera);
const trackSystem = new TrackSystem(scene, route, textures);
const scenery = new ScenerySystem(scene, route, textures);

atmosphere.onPresetChange((preset) => {
  scenery.setWindowGlowMultiplier(preset.windowGlowMultiplier);
  document.querySelectorAll('#time-select .seg-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.preset === preset.id);
  });
  if (typeof syncHomeSummary === 'function') syncHomeSummary();
});
scenery.setWindowGlowMultiplier(atmosphere.currentPreset.windowGlowMultiplier);

const physics = new TrainPhysics(route);
const cabView = new DriverCabView(scene, camera, route, scenery.rollingStock);
const sound = new TrainSoundEngine();
const announcements = new AnnouncementAndCalloutSystem(sound, commsCaption);

// --- アプリケーション状態 ---
let isDrivingStarted = false;
let isHudVisible = true;
let wasMovingSinceStop = false;
let toastTimeoutId = null;

function showToast(message, durationMs = 4200) {
  statusToast.textContent = message;
  statusToast.classList.remove('hidden');
  if (toastTimeoutId) clearTimeout(toastTimeoutId);
  toastTimeoutId = setTimeout(() => {
    statusToast.classList.add('hidden');
  }, durationMs);
}

function syncWeatherAndLightButtons() {
  const isRain = atmosphere.weatherMode === 'rain';
  if (btnToggleWeather) {
    btnToggleWeather.textContent = isRain ? '天候: 雨天 (R)' : '天候: 晴 (R)';
    btnToggleWeather.classList.toggle('rain-active', isRain);
  }
  if (btnToggleWiper) {
    btnToggleWiper.textContent = cabView.wiperActive ? 'ワイパー: ON' : 'ワイパー: OFF';
    btnToggleWiper.classList.toggle('rain-active', cabView.wiperActive);
  }
  if (btnToggleBeam) {
    btnToggleBeam.textContent = cabView.headlightMode === 'high' ? '前照灯: 強' : '前照灯: 減光';
  }
  document.querySelectorAll('#weather-select .seg-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.weather === (isRain ? 'rain' : 'clear'));
  });
  if (typeof syncHomeSummary === 'function') syncHomeSummary();
}

function applyWeatherMode(mode, { silentToast = false } = {}) {
  const isRain = mode === 'rain';
  atmosphere.setWeather(isRain ? 'rain' : 'clear');
  trackSystem.setWetness(isRain ? 1.0 : 0.0);
  scenery.setWetness(isRain ? 1.0 : 0.0);
  physics.setWeatherRain(isRain);
  cabView.setWeatherRain(isRain);
  sound.setRainIntensity(isRain ? 1.0 : 0.0);
  syncWeatherAndLightButtons();
  broadcastCockpitTelemetry(null, true);
  if (!silentToast && isDrivingStarted) {
    showToast(
      isRain
        ? '雨天モード：ワイパー・耐雪ブレーキ作動（レール湿潤につき制動距離にご注意ください）'
        : '晴天（ドライレール）モードへ切り替えました',
      3800
    );
  }
}

// --- ホーム画面の発車駅状態 ＆ ゼロノッチ安全インターロック ---
let selectedStartDistance = 0;
let selectedStartStationId = 'nippori';
let isZeroNotchLocked = false;

// --- ノッチラダー UI 構築（操作音は物理コントローラーに委ねるため合成クリック音なし） ---
const notchChipEls = [];
NOTCH_STEPS.forEach((step, index) => {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = `notch-chip type-${step.type}`;
  btn.textContent = step.id;
  btn.title = `${step.label}`;
  btn.addEventListener('click', () => {
    sound.init();
    if (physics.doorsOpen) {
      physics.notchIndex = 0;
      syncNotchHud();
      broadcastCockpitTelemetry(null, true);
      showToast('戸開EBロック中：扉が開いている間は非常ブレーキ (EB) で固定されます', 2800);
      return;
    }
    isZeroNotchLocked = false;
    physics.notifyDriverActivity();
    sound.setEbBuzzerActive(false);
    if (physics.notchIndex !== index) {
      physics.notchIndex = index;
      syncNotchHud();
      broadcastCockpitTelemetry(null, true);
    }
  });
  notchLadder.appendChild(btn);
  notchChipEls.push(btn);
});

function syncNotchHud() {
  const notch = physics.currentNotch;
  hudNotchText.textContent = notch.id;
  notchChipEls.forEach((el, idx) => {
    el.classList.toggle('active', idx === physics.notchIndex);
  });
}
syncNotchHud();

function syncDoorButton() {
  btnDoors.textContent = physics.doorsOpen ? '扉開中 (EB)' : '扉閉';
  btnDoors.classList.toggle('doors-open', physics.doorsOpen);
}
syncDoorButton();

// --- ホーム画面の路線図・発車駅セレクター ＆ 実録サンプリング音源ローダー ---
const btnLoadSamples = document.getElementById('btn-load-samples');
const inputAudioSamples = document.getElementById('input-audio-samples');
const sampleStatusLabel = document.getElementById('sample-status-label');

async function handleSelectedAudioFiles(files) {
  if (!files || files.length === 0) return;
  sound.init();
  const keys = await sound.loadUserAudioFiles(files);
  const allKeys = sound.getLoadedSampleKeys();
  if (sampleStatusLabel) {
    sampleStatusLabel.textContent =
      allKeys.length > 0
        ? `読込済 (${allKeys.length}件): ${allKeys.join(', ')}`
        : '有効な音声ファイルが見つかりませんでした';
  }
  if (keys.length > 0) {
    showToast(`サンプリング音源を ${keys.length} 件読み込みました: ${keys.join(', ')}`, 4200);
  }
}

if (btnLoadSamples && inputAudioSamples) {
  btnLoadSamples.addEventListener('click', () => inputAudioSamples.click());
  inputAudioSamples.addEventListener('change', (e) => {
    handleSelectedAudioFiles(e.target.files);
  });
}

window.addEventListener('dragover', (e) => {
  e.preventDefault();
});
window.addEventListener('drop', (e) => {
  if (e.dataTransfer?.files?.length) {
    e.preventDefault();
    handleSelectedAudioFiles(e.dataTransfer.files);
  }
});

// --- 独立コンソールメニュー（『電車でGO!!』スタイル 6ページ遷移・URLハッシュ履歴対応） ---
const DENGO_PAGES = {
  title: { kicker: 'TITLE SCREEN', heading: 'タイトル画面' },
  menu: { kicker: 'MODE SELECT', heading: 'モードセレクト' },
  freerun: { kicker: 'FREE RUN · DISPATCH', heading: 'フリー走行・乗務条件設定' },
  missions: { kicker: 'SCENARIO SELECT', heading: 'シチュエーション乗務（全6行路）' },
  controller: { kicker: 'MASCON STUDIO', heading: 'マスコン・コントローラー点検' },
  garage: { kicker: 'GARAGE & AUDIO', heading: 'E531系車両図鑑・実録音源・操作案内' },
};

const MODE_PREVIEW_INFO = {
  freerun: {
    kicker: 'MODE 01 · FREE RUN',
    title: 'フリー走行（乗務条件設定）',
    desc: '列車種別（快速 1685H／特別快速 3187M）、発車駅（日暮里・三河島・南千住・北千住）、夕景プリセット、晴雨粘着条件を自由に組み合わせて終着・松戸 (15.7 km) へ出発します。',
  },
  missions: {
    kicker: 'MODE 02 · SCENARIO SELECT',
    title: 'シチュエーション乗務（全6行路）',
    desc: '「北千住発・複々線 120 km/h 快走＆緩行線追抜」や「特別快速 3187M 俊足直行」など、日暮里〜松戸間の実車乗務シチュエーションから選んですぐに出発できます（減点・制限時間なし）。',
  },
  controller: {
    kicker: 'MODE 03 · MASCON CHECK',
    title: 'マスコン・コントローラー点検',
    desc: 'ELECOM JC-PS101USV 経由の『電車でGO!』専用コントローラー全15段リアルタイム確認、N/P4同一信号の基準補正、ボタン割当・実機学習を行う専用ルームです。',
  },
  garage: {
    kicker: 'MODE 04 · GARAGE & AUDIO',
    title: 'E531系車両図鑑・実録音源・操作案内',
    desc: '勝田車両センター E531系0番台（K401編成・10両）の号車別編成図と車両諸元、お手持ちの実録サンプリング音源の読込・試聴、操作一覧を確認できます。',
  },
  sidecar: {
    kicker: 'MODE 05 · SIDECAR TIMS',
    title: '別窓LCD計器モニタ起動 (SideCar)',
    desc: 'iPad (SideCar) やサブディスプレイ向けに、E531系グラスコックピット速度計・TIMSモニタを別ウィンドウで開き、メイン画面の前面展望と完全同期させます。',
  },
};

const MISSION_PRESETS = {
  m01: {
    id: 'm01',
    code: 'DUTY 01 · 1685H RAPID FULL',
    title: '夕暮れの常磐快速・全区間 15.7 km 走破',
    service: 'rapid',
    stationId: 'nippori',
    startDist: 0,
    timePreset: 'golden_hour',
    weather: 'clear',
    tags: ['全5駅停車 (15.7 km)', '最高 120 km/h', 'ドライレール'],
    desc: '16:35の黄金色に染まる日暮里駅4番線から出発し、三河島・南千住・北千住を経て、荒川・中川・江戸川の3大鉄橋と綾瀬〜金町の複々線120 km/h区間を駆け抜け、千葉県・松戸駅1番線(15.7 km)を目指す全線走破行路です。',
    limits: ['日暮里 55', '▸', '大カーブ 60', '▸', '北千住 45', '▸', '複々線 120', '▸', '松戸進入 60 km/h'],
  },
  m06: {
    id: 'm06',
    code: 'DUTY 02 · 1685H 120km/h QUADRUPLE',
    title: '北千住発・複々線 120 km/h 快走＆緩行線追抜',
    service: 'rapid',
    stationId: 'kitasenju',
    startDist: 5200,
    timePreset: 'magic_hour',
    weather: 'clear',
    tags: ['北千住 ▸ 松戸 (10.5 km)', '緩行線E233追抜', '金町立体交差'],
    desc: '北千住1番線を発車し、荒川放水路の6連トラス橋と小菅立体交差を抜けると最高120 km/hの線路別複々線へ！左手を走る常磐緩行線E233系2000番台を豪快に追い抜き、金町オーバークロスと江戸川橋梁を越えて松戸1番線を目指します。',
    limits: ['北千住発 75', '▸', '荒川橋梁 95', '▸', '綾瀬〜金町 120', '▸', '金町交差 110', '▸', '江戸川 120 ▸ 松戸 60'],
  },
  m02: {
    id: 'm02',
    code: 'DUTY 03 · 1685H RAPID',
    title: '茜色の高架快走・三河島発ロングラン',
    service: 'rapid',
    stationId: 'mikawashima',
    startDist: 1200,
    timePreset: 'magic_hour',
    weather: 'clear',
    tags: ['三河島 ▸ 松戸 (14.5 km)', 'ロングレール高架', '隅田川貨物駅並走'],
    desc: '三河島駅1番線から出発し、95 km/h高架直線・南千住・北千住を経て120 km/h複々線区間から松戸まで通し乗務する14.5 kmロングラン行路です。',
    limits: ['三河島発 75', '▸', '高架直線 95', '▸', '北千住 45', '▸', '複々線 120', '▸', '松戸進入 60 km/h'],
  },
  m03: {
    id: 'm03',
    code: 'DUTY 04 · 1685H 4-RIVER BRIDGES',
    title: '4大河川橋梁を渡る・南千住発 ▸ 松戸',
    service: 'rapid',
    stationId: 'minamisenju',
    startDist: 3400,
    timePreset: 'magic_hour',
    weather: 'clear',
    tags: ['南千住 ▸ 松戸 (12.3 km)', '隅田・荒川・中川・江戸川', '県境渡河'],
    desc: '南千住1番線から出発し、隅田川橋梁・北千住停車に続いて荒川・中川・江戸川の計4大ワーレントラス鉄橋をすべて制覇して千葉県・松戸へ至る鉄橋堪能行路です。',
    limits: ['隅田川 85', '▸', '北千住 45', '▸', '荒川 95', '▸', '複々線 120', '▸', '江戸川 120 ▸ 松戸 60'],
  },
  m04: {
    id: 'm04',
    code: 'DUTY 05 · 3187M SPECIAL RAPID',
    title: '特別快速 3187M 俊足直行（日暮里 ▸ 北千住 ▸ 松戸）',
    service: 'special_rapid',
    stationId: 'nippori',
    startDist: 0,
    timePreset: 'magic_hour',
    weather: 'clear',
    tags: ['三河島・南千住・緩行3駅 通過', '最高 120 km/h', '特別快速 3187M'],
    desc: '土浦行「特別快速 3187M」として日暮里4番線を発車し、三河島・南千住を通過して北千住に停車、さらに綾瀬・亀有・金町を120 km/hで連続通過して松戸1番線へ駆け抜ける花形行路です。',
    limits: ['日暮里 55', '▸', '南千住通過 95', '▸', '北千住停車 45', '▸', '複々線通過 120', '▸', '松戸進入 60'],
  },
  m05: {
    id: 'm05',
    code: 'DUTY 06 · RAIN & TWILIGHT',
    title: '雨夜の湿潤レール粘着乗務・全区間',
    service: 'rapid',
    stationId: 'nippori',
    startDist: 0,
    timePreset: 'twilight',
    weather: 'rain',
    tags: ['雨天・湿潤粘着 (15.7 km)', 'フロントワイパー', '耐雪ブレーキ'],
    desc: '群青の薄暮と本降りの雨が重なる日暮里〜松戸全区間15.7 km乗務です。120 km/h高速域からの松戸進入減速では湿潤滑走が発生しやすいため、耐雪ブレーキと早めの段階制動を活用してください。',
    limits: ['湿潤粘着低下', '▸', 'ワイパー稼働', '▸', '耐雪制動 ON推奨', '▸', '120km/hからの早め制動'],
  },
};

let currentHomePage = 'title';
let lastPreDrivePage = 'freerun';
let selectedMenuModeKey = 'freerun';
let selectedMissionId = 'm01';
let homeCamMode = 'hero';
let isHomeZenMode = false;
let homeZenBlend = 0;
let homeLookYaw = 0;
let homeLookPitch = 0;
let needsHomeSceneWarmFrame = true;
let wipeTimerA = null;
let wipeTimerB = null;

function triggerDenGoWipe(titleText, subText) {
  if (!dengoTransition || isRenderPaused) return;
  if (dengoWipeTitle && titleText) dengoWipeTitle.textContent = titleText;
  if (dengoWipeSub && subText) dengoWipeSub.textContent = subText;
  if (wipeTimerA) clearTimeout(wipeTimerA);
  if (wipeTimerB) clearTimeout(wipeTimerB);

  dengoTransition.classList.remove('closing');
  dengoTransition.classList.add('active');
  wipeTimerA = setTimeout(() => {
    dengoTransition.classList.add('closing');
  }, 300);
  wipeTimerB = setTimeout(() => {
    dengoTransition.classList.remove('active', 'closing');
  }, 640);
}

function setHomePage(pageId, { pushHistory = true } = {}) {
  const validPage = DENGO_PAGES[pageId] ? pageId : 'menu';
  currentHomePage = validPage;
  if (validPage === 'freerun' || validPage === 'missions') {
    lastPreDrivePage = validPage;
  }
  if (validPage === 'title') {
    needsHomeSceneWarmFrame = true;
  }

  startOverlay.dataset.currentPage = validPage;
  document.querySelectorAll('#start-overlay [data-dengo-page]').forEach((el) => {
    el.classList.toggle('hidden', el.dataset.dengoPage !== validPage);
  });

  const meta = DENGO_PAGES[validPage];
  if (dengoPageKicker) dengoPageKicker.textContent = meta.kicker;
  if (dengoPageHeading) dengoPageHeading.textContent = meta.heading;

  if (dengoStepNav) {
    dengoStepNav.querySelectorAll('[data-nav-page]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.navPage === validPage);
    });
  }

  if (pushHistory && typeof window.history?.replaceState === 'function') {
    const targetHash = `#${validPage}`;
    if (window.location.hash !== targetHash) {
      window.history.pushState({ dengoPage: validPage }, '', targetHash);
    }
  }
}

function setMenuModeHighlight(modeKey) {
  if (!MODE_PREVIEW_INFO[modeKey]) return;
  selectedMenuModeKey = modeKey;
  document.querySelectorAll('.dengo-mode-card').forEach((card) => {
    card.classList.toggle('selected', card.dataset.modePreview === modeKey);
  });
  const info = MODE_PREVIEW_INFO[modeKey];
  if (menuPreviewKicker) menuPreviewKicker.textContent = info.kicker;
  if (menuPreviewTitle) menuPreviewTitle.textContent = info.title;
  if (menuPreviewDesc) menuPreviewDesc.textContent = info.desc;
}

function applyServiceSelection(svc) {
  physics.setServiceType(svc);
  document.querySelectorAll('#service-select [data-service]').forEach((b) => {
    b.classList.toggle('active', b.dataset.service === svc);
  });
  hudLineBadge.textContent = svc === 'special_rapid' ? 'JJ 特快' : 'JJ 快速';
  hudLineBadge.classList.toggle('special', svc === 'special_rapid');

  if (svc === 'special_rapid' && selectedStartDistance !== 0 && selectedStartDistance !== 5200) {
    selectedStartDistance = 0;
    selectedStartStationId = 'nippori';
    if (!isDrivingStarted) physics.reset(0);
  }
  needsHomeSceneWarmFrame = true;
}

function applyMissionPreset(missionId) {
  const m = MISSION_PRESETS[missionId] || MISSION_PRESETS.m01;
  selectedMissionId = m.id;

  document.querySelectorAll('#mission-list [data-mission-id]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.missionId === m.id);
  });

  if (missionDetailCode) missionDetailCode.textContent = m.code;
  if (missionDetailTitle) missionDetailTitle.textContent = m.title;
  if (missionDetailDesc) missionDetailDesc.textContent = m.desc;
  if (missionDetailTags) {
    missionDetailTags.innerHTML = m.tags.map((t) => `<span>${t}</span>`).join('');
  }
  if (missionDetailLimits) {
    missionDetailLimits.innerHTML = m.limits.map((s) => `<span>${s}</span>`).join('');
  }

  selectedStartDistance = m.startDist;
  selectedStartStationId = m.stationId;
  applyServiceSelection(m.service);
  atmosphere.applyPreset(m.timePreset);
  hudAtmosphereSelect.value = m.timePreset;
  applyWeatherMode(m.weather, { silentToast: true });
  if (!isDrivingStarted) {
    physics.reset(selectedStartDistance);
    announcements.reset(selectedStartDistance);
  }
  needsHomeSceneWarmFrame = true;
  syncHomeRouteDiagram();
}

// タイトル画面・ヘッダー・モードカードイベント配線
btnTitleStart?.addEventListener('click', () => {
  sound.init();
  setHomePage('menu');
});
btnTitleQuickFree?.addEventListener('click', () => {
  sound.init();
  setHomePage('freerun');
});
btnTitleQuickCtrl?.addEventListener('click', () => {
  sound.init();
  setHomePage('controller');
});

btnDengoBack?.addEventListener('click', () => {
  if (currentHomePage === 'menu') {
    setHomePage('title');
  } else {
    setHomePage('menu');
  }
});

dengoStepNav?.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-nav-page]');
  if (!btn) return;
  setHomePage(btn.dataset.navPage);
});

document.querySelectorAll('.dengo-mode-card').forEach((card) => {
  card.addEventListener('pointerenter', () => {
    if (card.dataset.modePreview) setMenuModeHighlight(card.dataset.modePreview);
  });
  card.addEventListener('focus', () => {
    if (card.dataset.modePreview) setMenuModeHighlight(card.dataset.modePreview);
  });
  card.addEventListener('click', () => {
    sound.init();
    if (card.dataset.gotoPage) {
      setHomePage(card.dataset.gotoPage);
    }
  });
});

btnMenuSidecar?.addEventListener('click', () => {
  openInstrumentPanel();
});

btnDockMascon?.addEventListener('click', () => {
  setHomePage('controller');
});

btnCtrlToFreerun?.addEventListener('click', () => {
  setHomePage('freerun');
});

missionListEl?.addEventListener('click', (e) => {
  const item = e.target.closest('[data-mission-id]');
  if (!item) return;
  applyMissionPreset(item.dataset.missionId);
});

btnStartMission?.addEventListener('click', () => {
  applyMissionPreset(selectedMissionId);
  startDrivingSession();
});

btnEditMissionFreerun?.addEventListener('click', () => {
  applyMissionPreset(selectedMissionId);
  setHomePage('freerun');
});

window.addEventListener('popstate', () => {
  const h = (window.location.hash || '').replace(/^#/, '');
  if (h === 'drive') {
    if (!isDrivingStarted) startDrivingSession({ fromPopState: true });
  } else if (DENGO_PAGES[h]) {
    if (isDrivingStarted) {
      returnToHomeScreen({ targetPage: h, fromPopState: true });
    } else {
      setHomePage(h, { pushHistory: false });
    }
  }
});

if (homeCamSelect) {
  homeCamSelect.addEventListener('change', (e) => {
    homeCamMode = e.target.value || 'hero';
    homeLookYaw = 0;
    homeLookPitch = 0;
    cabView.resetLookOffset();
    needsHomeSceneWarmFrame = true;
    syncHomeSummary();
    e.target.blur();
  });
}

const HOME_STATION_META = {
  nippori: {
    code: 'JJ02',
    name: '日暮里',
    track: '4番線',
    km: '0.0 km',
  },
  mikawashima: {
    code: 'JJ03',
    name: '三河島',
    track: '1番線',
    km: '1.2 km',
  },
  minamisenju: {
    code: 'JJ04',
    name: '南千住',
    track: '1番線',
    km: '3.4 km',
  },
  kitasenju: {
    code: 'JJ05',
    name: '北千住',
    track: '1番線',
    km: '5.2 km',
  },
};

const HOME_TIME_SHORT = {
  magic_hour: '茜色マジックアワー',
  golden_hour: '黄金色の夕暮れ',
  twilight: '群青の薄暮',
};

function syncHomeSummary() {
  const isSpecial = physics.serviceType === 'special_rapid';
  const stMeta = HOME_STATION_META[selectedStartStationId] || HOME_STATION_META.nippori;
  const weatherLabel = atmosphere.weatherMode === 'rain' ? '雨天・湿潤レール' : '晴天（ドライ）';
  const timeLabel = HOME_TIME_SHORT[atmosphere.currentPreset?.id] || '茜色マジックアワー';
  const svcTitle = isSpecial ? '3187M 特別快速' : '1685H 快速';
  const summaryLine = `${svcTitle} ｜ ${stMeta.name} ${stMeta.track}発 (${stMeta.km}) ▸ 松戸 ｜ ${weatherLabel} · ${timeLabel}`;

  if (homeJjBadge) {
    homeJjBadge.classList.toggle('special', isSpecial);
  }
  if (homeTrainDesignation) {
    homeTrainDesignation.textContent = isSpecial
      ? '3187M 常磐線 特別快速 土浦行 · E531系0番台 K401編成 (10両) ／ 実寸 15.7 km・最高 120 km/h'
      : '1685H 常磐線（快速）取手行 · E531系0番台 K401編成 (10両) ／ 実寸 15.7 km・最高 120 km/h';
  }
  if (homeDockSummary) {
    homeDockSummary.textContent = summaryLine;
  }
  if (menuCurrentSummary) {
    menuCurrentSummary.textContent = summaryLine;
  }

  // フリー走行 右側LED行先表示器＆指示書スペック更新
  if (freerunLedNo) freerunLedNo.textContent = isSpecial ? '3187M' : '1685H';
  if (freerunLedType) {
    freerunLedType.textContent = isSpecial ? '特別快速' : '快 速';
    freerunLedType.className = `led-type ${isSpecial ? 'special' : 'rapid'}`;
  }
  if (freerunLedDest) freerunLedDest.textContent = isSpecial ? '土 浦' : '取 手';
  if (freerunLedEn) {
    freerunLedEn.textContent = isSpecial
      ? 'SPECIAL RAPID · FOR TSUCHIURA'
      : 'JOBAN LINE · FOR TORIDE';
  }
  if (freerunSpecSection) {
    freerunSpecSection.textContent = `${stMeta.name} ${stMeta.track} (${stMeta.km}) ▸ 松戸 1番線 (15.7 km)`;
  }
  if (freerunSpecEnv) {
    freerunSpecEnv.textContent = `${weatherLabel} · ${timeLabel}`;
  }

  if (homeSceneCaptionText) {
    if (homeCamMode === 'greencar') {
      homeSceneCaptionText.textContent = `ATTRACT 3D · ${stMeta.code} ${stMeta.name}駅 · 4・5号車 サロE531形 2階建てグリーン車`;
    } else if (homeCamMode === 'corridor') {
      homeSceneCaptionText.textContent =
        'ATTRACT 3D · 日暮里 14線並走鉄道コリドー（東北新幹線・山手・京浜東北・宇都宮・常磐・京成）';
    } else if (homeCamMode === 'sumida') {
      homeSceneCaptionText.textContent =
        'ATTRACT 3D · 隅田川橋梁（鋼下路ワーレントラス・水面夕景反射 · 4.0 km地点）';
    } else if (homeCamMode === 'quadruple') {
      homeSceneCaptionText.textContent =
        'ATTRACT 3D · JL19 綾瀬駅・常磐快速×緩行線 線路別複々線120km/h快走区間 (7.7 km地点)';
    } else if (homeCamMode === 'kanamachi') {
      homeSceneCaptionText.textContent =
        'ATTRACT 3D · 金町オーバークロス立体交差（常磐緩行線高架橋が快速線を左→右へ横断 · 12.5 km地点）';
    } else if (homeCamMode === 'cab_preview') {
      homeSceneCaptionText.textContent =
        'ATTRACT 3D · クハE531 運転台インテリア（ドラッグで360°見回し可能）';
    } else {
      homeSceneCaptionText.textContent = `ATTRACT 3D · ${stMeta.code} ${stMeta.name}駅 ${stMeta.track} · E531系0番台 K401編成`;
    }
  }
}

function syncHomeRouteDiagram() {
  const isSpecial = physics.serviceType === 'special_rapid';
  if (routeTagNippori) {
    routeTagNippori.textContent = selectedStartStationId === 'nippori' ? '始発' : '既発';
  }
  if (routeTagMikawashima) {
    routeTagMikawashima.textContent = isSpecial
      ? '通過'
      : selectedStartStationId === 'mikawashima'
        ? '始発'
        : selectedStartDistance > 1200
          ? '既発'
          : '停車';
  }
  if (routeTagMinamisenju) {
    routeTagMinamisenju.textContent = isSpecial
      ? '通過'
      : selectedStartStationId === 'minamisenju'
        ? '始発'
        : selectedStartDistance > 3400
          ? '既発'
          : '停車';
  }
  if (routeTagKitasenju) {
    routeTagKitasenju.textContent = selectedStartStationId === 'kitasenju' ? '始発' : '停車';
  }

  document.querySelectorAll('#start-station-select [data-route-st]').forEach((node) => {
    const stId = node.dataset.routeSt;
    const isPassed =
      (isSpecial && (stId === 'mikawashima' || stId === 'minamisenju')) ||
      (selectedStartDistance >= 1200 && stId === 'nippori') ||
      (selectedStartDistance >= 3400 && stId === 'mikawashima') ||
      (selectedStartDistance >= 5200 && stId === 'minamisenju');
    node.classList.toggle('passed-station', isPassed && stId !== selectedStartStationId);
  });

  if (startStationSelect) {
    startStationSelect.querySelectorAll('[data-start-dist]').forEach((b) => {
      const dist = Number(b.dataset.startDist);
      b.disabled = isSpecial && dist !== 0 && dist !== 5200;
      b.classList.toggle('active', dist === selectedStartDistance);
    });
  }

  if (homeRouteBrief) {
    if (selectedStartStationId === 'kitasenju') {
      homeRouteBrief.textContent =
        '【北千住1番線発 ▸ 松戸 (10.5 km)】荒川放水路の6連トラス橋(95 km/h)と小菅交差を越えると、最高120 km/hの線路別複々線へ！綾瀬・亀有・金町を通過しつつ緩行線E233系を追い抜き、金町オーバークロス・江戸川橋梁を経て松戸1番線(進入60 km/h)を目指します。';
    } else if (isSpecial) {
      homeRouteBrief.textContent =
        '【3187M 特別快速】日暮里4番線発車後、三河島・南千住を通過して北千住1番線に停車。さらに北千住〜松戸間では最高120 km/hで綾瀬・亀有・金町を通過し、終着・松戸1番線(15.7 km)へ駆け抜けます。';
    } else if (selectedStartStationId === 'mikawashima') {
      homeRouteBrief.textContent =
        '【1685H 快速・三河島発】高架1番線を発車後、95 km/h直線区間・南千住・北千住を経て120 km/h複々線区間から松戸1番線(14.5 km先)へ乗務します。';
    } else if (selectedStartStationId === 'minamisenju') {
      homeRouteBrief.textContent =
        '【1685H 快速・南千住発】隅田川橋梁(85 km/h)から北千住1番線(進入45 km/h)に停車後、荒川・中川・江戸川の3大鉄橋と複々線120 km/h区間を越えて松戸1番線を目指します。';
    } else {
      homeRouteBrief.textContent =
        '【1685H 快速・日暮里発】4番線発車直後に片渡り分岐(55 km/h)とR300三河島大カーブ(60 km/h)が連続します。北千住以北では最高120 km/hの複々線快走区間を経て終着・松戸1番線(15.7 km)を目指します。';
    }
  }

  syncHomeSummary();
}

document.getElementById('service-select').addEventListener('click', (e) => {
  const btn = e.target.closest('[data-service]');
  if (!btn) return;
  applyServiceSelection(btn.dataset.service);
  syncHomeRouteDiagram();
});

if (startStationSelect) {
  startStationSelect.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-start-dist]');
    if (!btn || btn.disabled) return;
    selectedStartDistance = Number(btn.dataset.startDist) || 0;
    selectedStartStationId = btn.dataset.stId || 'nippori';
    homeLookYaw = 0;
    homeLookPitch = 0;
    needsHomeSceneWarmFrame = true;
    if (
      homeCamMode === 'corridor' ||
      homeCamMode === 'sumida' ||
      homeCamMode === 'quadruple' ||
      homeCamMode === 'kanamachi'
    ) {
      homeCamMode = 'hero';
      if (homeCamSelect) homeCamSelect.value = 'hero';
    }
    if (!isDrivingStarted) {
      physics.reset(selectedStartDistance);
      announcements.reset(selectedStartDistance);
    }
    syncHomeRouteDiagram();
  });
}

// URLハッシュに有効なページ指定があれば復元、なければタイトル画面を表示
{
  const initialHash = (window.location.hash || '').replace(/^#/, '');
  if (DENGO_PAGES[initialHash]) {
    setHomePage(initialHash, { pushHistory: false });
  } else {
    setHomePage('title', { pushHistory: false });
  }
}
syncHomeRouteDiagram();

document.getElementById('time-select').addEventListener('click', (e) => {
  const btn = e.target.closest('[data-preset]');
  if (!btn) return;
  document.querySelectorAll('#time-select .seg-btn').forEach((b) => b.classList.remove('active'));
  btn.classList.add('active');

  const preset = btn.dataset.preset;
  atmosphere.applyPreset(preset);
  hudAtmosphereSelect.value = preset;
  needsHomeSceneWarmFrame = true;
  syncHomeSummary();
});

const weatherSelectEl = document.getElementById('weather-select');
if (weatherSelectEl) {
  weatherSelectEl.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-weather]');
    if (!btn) return;
    applyWeatherMode(btn.dataset.weather, { silentToast: true });
    needsHomeSceneWarmFrame = true;
    syncHomeSummary();
  });
}

btnPreviewHorn?.addEventListener('click', () => {
  sound.init();
  sound.playHorn('air');
});
btnPreviewElecHorn?.addEventListener('click', () => {
  sound.init();
  sound.playHorn('elec');
});
btnPreviewBuzzer?.addEventListener('click', () => {
  sound.init();
  sound.playConductorBuzzer();
});
btnPreviewAts?.addEventListener('click', () => {
  sound.init();
  sound.playAtsChimePair();
});

function handleHomePrimaryConfirm() {
  sound.init();
  if (currentHomePage === 'title') {
    setHomePage('menu');
    return true;
  }
  if (currentHomePage === 'menu') {
    if (selectedMenuModeKey === 'sidecar') {
      openInstrumentPanel();
    } else if (DENGO_PAGES[selectedMenuModeKey]) {
      setHomePage(selectedMenuModeKey);
    } else {
      setHomePage('freerun');
    }
    return true;
  }
  if (currentHomePage === 'missions') {
    applyMissionPreset(selectedMissionId);
    startDrivingSession();
    return true;
  }
  if (currentHomePage === 'controller') {
    // マスコン点検ページでは START ボタンの点灯試験ができるよう画面遷移させない！
    return true;
  }
  if (currentHomePage === 'garage') {
    setHomePage('freerun');
    return true;
  }
  startDrivingSession();
  return true;
}

function startDrivingSession({ fromPopState = false } = {}) {
  if (isDrivingStarted) return;
  isDrivingStarted = true;
  sound.init();

  const stMeta = HOME_STATION_META[selectedStartStationId] || HOME_STATION_META.nippori;
  const svcText = physics.serviceType === 'special_rapid' ? '3187M 特別快速 土浦行' : '1685H 常磐線（快速）取手行';
  triggerDenGoWipe(`出発進行 — ${stMeta.name}駅 ${stMeta.track}`, `${svcText} · E531系0番台 K401編成`);

  if (!fromPopState && typeof window.history?.pushState === 'function') {
    window.history.pushState({ dengoPage: 'drive' }, '', '#drive');
  }

  // ホーム画面の3D外観ショーケースカメラから一人称運転席マウントへ確実に復帰
  cabView.eyeHolder.add(camera);
  camera.position.set(0, 0, 0);
  camera.rotation.set(0, 0, 0);
  cabView.setSpectatorMode(false);
  cabView.resetLookOffset();

  // ホーム画面でのテスト入力に影響されないよう、選択された発車駅で車両物理・放送をクリーン初期化
  physics.reset(selectedStartDistance);
  announcements.reset(selectedStartDistance);
  wasMovingSinceStop = false;
  sound.stopDepartureMelody();
  sound.setAtsChimeActive(false);
  sound.setEbBuzzerActive(false);

  // 物理コントローラー接続時は安全を確認して初期ノッチを同期（力行位置のままSTARTした場合はB4でゼロノッチ保護）
  if (dengo.connected && dengo.confirmedNotchIndex !== null) {
    if (dengo.confirmedNotchIndex <= NEUTRAL_INDEX) {
      physics.notchIndex = dengo.confirmedNotchIndex;
      isZeroNotchLocked = false;
    } else {
      physics.notchIndex = 5; // B4 保持
      isZeroNotchLocked = true;
    }
  } else {
    physics.notchIndex = 5;
    isZeroNotchLocked = false;
  }

  syncNotchHud();
  syncDoorButton();
  broadcastCockpitTelemetry(null, true);

  startOverlay.classList.add('hidden');
  hudLayer.classList.remove('hidden');

  const stLabels = {
    0: '日暮里駅 4番線',
    1200: '三河島駅 1番線',
    3400: '南千住駅 1番線',
    5200: '北千住駅 1番線',
  };
  const stLabel = stLabels[selectedStartDistance] || '日暮里駅 4番線';
  if (isZeroNotchLocked) {
    showToast(
      `${stLabel} — ハンドルが力行位置にあるためブレーキ保持中です。一度 N またはブレーキへ戻すと発車できます`,
      5200
    );
  } else {
    showToast(`${stLabel} — 出発準備完了（扉開中は絶対EBロック・ドラッグで360°見回し）`, 4500);
  }
}

function returnToHomeScreen({ targetPage = null, fromPopState = false } = {}) {
  if (!isDrivingStarted) return;
  if (isTheWorldActive) {
    setTheWorld(false, { silentToast: true });
  }
  isDrivingStarted = false;
  isZeroNotchLocked = false;
  wasMovingSinceStop = false;
  homeLookYaw = 0;
  homeLookPitch = 0;
  needsHomeSceneWarmFrame = true;
  heldKeys.clear();

  triggerDenGoWipe('乗務中断 — メニューへ戻ります', 'JR常磐線 運転シミュレーター');

  sound.stopDepartureMelody();
  sound.setAtsChimeActive(false);
  sound.setEbBuzzerActive(false);
  sound.update({
    speedKmh: 0,
    motorEffort: 0,
    zoneType: 'station',
    curvature: 0,
    bcPressure: 0,
    mrPressure: 840,
    passingTrain: { intensity: 0, relSpeedKmh: 0, carPulse: 0 },
  });
  announcements.cancelAll();

  physics.reset(selectedStartDistance);
  announcements.reset(selectedStartDistance);
  cabView.resetLookOffset();
  syncNotchHud();
  syncDoorButton();
  syncHomeSummary();
  broadcastCockpitTelemetry(null, true);

  const destPage = targetPage || lastPreDrivePage || 'menu';
  setHomePage(destPage, { pushHistory: !fromPopState });

  hudLayer.classList.add('hidden');
  btnRestoreHud.classList.add('hidden');
  isHudVisible = true;
  startOverlay.classList.remove('hidden');
}

btnStartDrive.addEventListener('click', () => startDrivingSession());
btnReturnHome?.addEventListener('click', () => {
  returnToHomeScreen({ targetPage: 'menu' });
  btnReturnHome.blur();
});

// --- ザ・ワールド（時間停止＋自由スペクテイターカメラ）状態 ---
let isTheWorldActive = false;
let specYaw = 0;
let specPitch = 0;
let specSpeed = 16;
let frozenElapsed = 0;
const heldKeys = new Set();
const _specEuler = new THREE.Euler(0, 0, 0, 'YXZ');
const _specFwd = new THREE.Vector3();
const _specRight = new THREE.Vector3();
const _specMove = new THREE.Vector3();
const _specWorldPos = new THREE.Vector3();
const _specWorldQuat = new THREE.Quaternion();
const _specWorldUp = new THREE.Vector3(0, 1, 0);

function syncWorldSpeedHud() {
  if (worldSpeedText) worldSpeedText.textContent = String(Math.round(specSpeed));
}

function setTheWorld(active, { silentToast = false } = {}) {
  if (active === isTheWorldActive) return;
  isTheWorldActive = active;
  heldKeys.clear();
  sound.init();

  if (active) {
    frozenElapsed = clock.elapsedTime;
    cabView._updatePlayerConsist(physics.distance);
    scene.updateMatrixWorld(true);
    camera.getWorldPosition(_specWorldPos);
    camera.getWorldQuaternion(_specWorldQuat);

    // 運転席マウントから切り離してワールド自由カメラへ（少し外へ出れば自分のE531系10両編成の外観を360°鑑賞可能！）
    scene.add(camera);
    camera.position.copy(_specWorldPos);
    _specEuler.setFromQuaternion(_specWorldQuat, 'YXZ');
    specYaw = _specEuler.y;
    specPitch = THREE.MathUtils.clamp(_specEuler.x, -1.52, 1.52);
    camera.rotation.order = 'YXZ';
    camera.rotation.set(specPitch, specYaw, 0);

    cabView.setSpectatorMode(true);
    sound.setTimeStopped(true);
    announcements.cancelAll();

    btnToggleWorld.classList.add('active');
    btnToggleWorld.textContent = '時間停止中 (Tで解除)';
    hudBottombar.classList.add('hidden');
    theWorldBanner.classList.remove('hidden');
    syncWorldSpeedHud();
    if (!silentToast) {
      showToast('ザ・ワールド発動 — 自列車E531系10両編成も外から鑑賞できます！（WASD移動・Tで解除）', 4200);
    }
  } else {
    cabView.eyeHolder.add(camera);
    camera.position.set(0, 0, 0);
    camera.rotation.set(0, 0, 0);
    cabView.setSpectatorMode(false);
    sound.setTimeStopped(false);

    btnToggleWorld.classList.remove('active');
    btnToggleWorld.textContent = 'ザ・ワールド (T)';
    theWorldBanner.classList.add('hidden');
    hudBottombar.classList.remove('hidden');
    clock.getDelta();
    if (!silentToast) {
      showToast('時は動き出す — 運転席へ復帰しました', 2400);
    }
  }
  broadcastCockpitTelemetry(null, true);
}

btnToggleWorld.addEventListener('click', () => {
  setTheWorld(!isTheWorldActive);
  btnToggleWorld.blur();
});

// --- 別ウィンドウ計器パネル（SideCar / サブディスプレイ対応）双方向同期 ---
const COCKPIT_CHANNEL_NAME = 'joban-sim-cockpit';
const COCKPIT_SNAPSHOT_KEY = 'joban-sim-cockpit-snapshot';
const cockpitChannel =
  typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel(COCKPIT_CHANNEL_NAME) : null;
let panelPopupWindow = null;
let isPanelConnected = false;
let lastPanelBroadcastMs = 0;
let lastPanelStorageMs = 0;
const panelMessageTargets = new Set();

function sendCockpitMessage(msg) {
  if (cockpitChannel) {
    try {
      cockpitChannel.postMessage(msg);
    } catch {
      // ignore channel errors
    }
  }
  for (const win of Array.from(panelMessageTargets)) {
    if (!win || win.closed) {
      panelMessageTargets.delete(win);
      continue;
    }
    try {
      win.postMessage(msg, '*');
    } catch {
      // ignore cross-window postMessage errors
    }
  }
}

function syncPanelButton() {
  if (!btnPopoutPanel) return;
  btnPopoutPanel.classList.toggle('panel-connected', isPanelConnected);
  btnPopoutPanel.textContent = isPanelConnected ? '別窓計器: 同期中 (P)' : '別窓計器 (P)';
}

function buildCockpitTelemetry(physState) {
  const st = physState || {
    distance: physics.distance,
    speedKmh: physics.speedKmh,
    bcPressure: physics.bcPressure,
    mrPressure: physics.mrPressure,
    motorEffort: physics.motorEffort,
    atsPatternSpeedKmh: physics.atsPatternSpeedKmh,
    atsPatternApproach: physics.atsPatternApproach,
    atsBrakeActive: physics.atsBrakeActive,
    ebWarningActive: physics.ebWarningActive,
    ebBrakeActive: physics.ebBrakeActive,
    snowBrake: physics.snowBrake,
    isRaining: physics.isRaining,
    frame: route.getFrameAt(physics.distance),
    zone: route.getTrackZoneAt(physics.distance),
  };
  const nextStop = physics.getNextScheduledStop();
  const remainingMeters = nextStop ? nextStop.stopDistance - st.distance : 0;
  const speedLimitObj = route.getSpeedLimitAt(st.distance);
  const notch = physics.currentNotch;
  const scheduled = physics.getScheduledStations();

  return {
    type: 'telemetry',
    isDrivingStarted,
    speedKmh: st.speedKmh,
    speedLimit: speedLimitObj.limit,
    atsPatternSpeedKmh: st.atsPatternSpeedKmh ?? physics.atsPatternSpeedKmh,
    atsPatternApproach: Boolean(st.atsPatternApproach ?? physics.atsPatternApproach),
    atsBrakeActive: Boolean(st.atsBrakeActive ?? physics.atsBrakeActive),
    ebWarningActive: Boolean(st.ebWarningActive ?? physics.ebWarningActive),
    ebBrakeActive: Boolean(st.ebBrakeActive ?? physics.ebBrakeActive),
    snowBrake: Boolean(st.snowBrake ?? physics.snowBrake),
    isRaining: Boolean(st.isRaining ?? physics.isRaining),
    headlightMode: cabView.headlightMode,
    notchIndex: physics.notchIndex,
    notchId: notch.id,
    notchType: notch.type,
    bcPressure: st.bcPressure,
    mrPressure: st.mrPressure ?? 840,
    lineVoltage: 1500,
    motorEffort: st.motorEffort ?? 0,
    distance: st.distance,
    gradient: st.frame ? st.frame.gradient : 0,
    zoneLabel: st.zone ? st.zone.label : '',
    serviceType: physics.serviceType,
    doorsOpen: physics.doorsOpen,
    nextStopName: nextStop ? nextStop.nameKanji : '松戸',
    remainingMeters,
    isTheWorldActive,
    stations: scheduled.map((s) => ({
      id: s.id,
      name: s.nameKanji,
      dist: s.stopDistance,
    })),
  };
}

function broadcastCockpitTelemetry(physState = null, force = false) {
  const now = performance.now();
  if (!force && now - lastPanelBroadcastMs < 32) return;
  lastPanelBroadcastMs = now;

  if (panelPopupWindow && panelPopupWindow.closed) {
    panelMessageTargets.delete(panelPopupWindow);
    panelPopupWindow = null;
    if (isPanelConnected) {
      isPanelConnected = false;
      syncPanelButton();
    }
  }

  const payload = buildCockpitTelemetry(physState);
  sendCockpitMessage(payload);

  if (force || now - lastPanelStorageMs >= 250) {
    lastPanelStorageMs = now;
    try {
      localStorage.setItem(COCKPIT_SNAPSHOT_KEY, JSON.stringify(payload));
    } catch {
      // ignore storage quota errors
    }
  }
}

/**
 * 指定ウィンドウの document 内へ運転台「計器モニタ」単体画面を直接構築・マウントする
 * （Pキー別窓ポップアップ ＆ ?panel=1 単独計器モードの両方で共用）
 */
function mountCockpitPanelIntoDocument(doc, win) {
  doc.title = '計器モニタ | SideCar / 別窓ディスプレイ';
  doc.head.innerHTML = `
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, user-scalable=no" />
    <title>計器モニタ | SideCar / 別窓ディスプレイ</title>
    <style>
      * { box-sizing: border-box; margin: 0; padding: 0; user-select: none; -webkit-user-select: none; }
      html, body { width: 100%; height: 100%; background: #0a0d11; overflow: hidden; }
      .meter-bezel {
        width: 100%; height: 100%;
        padding: clamp(4px, 1.1vmin, 14px);
        background: linear-gradient(180deg, #161a20 0%, #0b0e12 100%);
        display: flex; align-items: center; justify-content: center;
      }
      .meter-screen {
        width: 100%; height: 100%;
        background: #14181e;
        border: 2px solid #05070a;
        border-radius: 4px;
        box-shadow: inset 0 1px 4px rgba(0, 0, 0, 0.85), 0 0 0 1px rgba(255, 255, 255, 0.06);
        overflow: hidden; position: relative;
      }
      #meter-canvas { width: 100%; height: 100%; display: block; }
    </style>
  `;

  doc.body.innerHTML = `
    <main class="meter-bezel" aria-label="運転台 計器モニタ">
      <div class="meter-screen">
        <canvas id="meter-canvas" width="960" height="720"></canvas>
      </div>
    </main>
  `;

  const meterCanvas = doc.getElementById('meter-canvas');
  const meterCtx = meterCanvas.getContext('2d');

  let pState = buildCockpitTelemetry(null);
  let lastRxTime = performance.now();
  let brightnessStep = 0;

  const pChannel =
    typeof win.BroadcastChannel !== 'undefined' ? new win.BroadcastChannel(COCKPIT_CHANNEL_NAME) : null;

  const sendPanelCmd = (action, payload = {}) => {
    const msg = { type: 'cmd', action, ...payload };
    if (pChannel) {
      try {
        pChannel.postMessage(msg);
      } catch {
        // ignore
      }
    }
    if (win.opener && !win.opener.closed) {
      try {
        win.opener.postMessage(msg, '*');
      } catch {
        // ignore
      }
    } else if (win !== window) {
      window.postMessage(msg, '*');
    }
  };

  const onTelemetryPacket = (data) => {
    if (!data || typeof data !== 'object') return;
    if (data.type === 'telemetry') {
      pState = { ...pState, ...data };
      lastRxTime = performance.now();
    }
  };

  if (pChannel) {
    pChannel.onmessage = (ev) => onTelemetryPacket(ev.data);
    pChannel.postMessage({ type: 'panel-hello' });
  }
  win.addEventListener('message', (ev) => onTelemetryPacket(ev.data));
  win.addEventListener('beforeunload', () => {
    if (pChannel) pChannel.postMessage({ type: 'panel-bye' });
    if (win.opener && !win.opener.closed) {
      try {
        win.opener.postMessage({ type: 'panel-bye' }, '*');
      } catch {
        // ignore
      }
    }
  });

  const toggleFullscreen = () => {
    if (!doc.fullscreenElement) {
      doc.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      doc.exitFullscreen?.().catch(() => {});
    }
  };

  meterCanvas.addEventListener('click', (e) => {
    const rect = meterCanvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    if (nx < 0.075 && ny < 0.085) {
      toggleFullscreen();
    } else if (nx > 0.91 && ny > 0.89) {
      brightnessStep = (brightnessStep + 1) % 2;
    }
  });
  meterCanvas.addEventListener('dblclick', toggleFullscreen);

  win.addEventListener('keydown', (e) => {
    if (e.code === 'KeyS' || e.code === 'ArrowDown') {
      e.preventDefault();
      sendPanelCmd('pullHandle');
    } else if (e.code === 'KeyW' || e.code === 'ArrowUp') {
      e.preventDefault();
      sendPanelCmd('pushHandle');
    } else if (e.code === 'Space') {
      e.preventDefault();
      sendPanelCmd('setNeutral');
    } else if (e.code === 'Backspace' || e.code === 'KeyE') {
      e.preventDefault();
      sendPanelCmd('applyEB');
    } else if (e.code === 'KeyH' || e.code === 'Enter') {
      e.preventDefault();
      sendPanelCmd('horn');
    } else if (e.code === 'KeyD') {
      e.preventDefault();
      sendPanelCmd('toggleDoors');
    } else if (e.code === 'KeyF') {
      e.preventDefault();
      sendPanelCmd('melody');
    } else if (e.code === 'KeyT' && !e.repeat) {
      e.preventDefault();
      sendPanelCmd('toggleWorld');
    }
  });

  const renderPanelFrame = () => {
    if (win.closed) return;
    win.requestAnimationFrame(renderPanelFrame);

    if (performance.now() - lastRxTime > 400) {
      try {
        const snap = localStorage.getItem(COCKPIT_SNAPSHOT_KEY);
        if (snap) {
          const parsed = JSON.parse(snap);
          if (parsed && parsed.type === 'telemetry') {
            pState = { ...pState, ...parsed };
          }
        }
      } catch {
        // ignore
      }
    }

    drawDriverMeterScreen(meterCanvas, meterCtx, pState, {
      win,
      dimmed: brightnessStep === 1,
    });
  };

  renderPanelFrame();
}

function openInstrumentPanel() {
  sound.init();
  if (panelPopupWindow && !panelPopupWindow.closed) {
    panelPopupWindow.focus();
    broadcastCockpitTelemetry(null, true);
    showToast('計器モニタを前面に表示しました（SideCar / サブ画面へ移動可能）', 3200);
    return;
  }

  // 実車計器モニタと同じ約 4:3 比率のウィンドウを開き、その場で計器モニタ Canvas を直接マウント
  const features =
    'width=960,height=740,menubar=no,toolbar=no,location=no,status=no,resizable=yes';
  let win = null;
  try {
    win = window.open('', 'joban_cockpit_panel', features);
  } catch {
    win = null;
  }

  if (!win) {
    showToast(
      '別窓がブロックされました。ブラウザ右上のポップアップ許可、または panel.html を別タブで開いてください！',
      5800
    );
    return;
  }

  panelPopupWindow = win;
  panelMessageTargets.add(win);
  isPanelConnected = true;
  syncPanelButton();

  try {
    mountCockpitPanelIntoDocument(win.document, win);
  } catch {
    const url = new URL(window.location.href);
    url.searchParams.set('panel', '1');
    win.location.href = url.toString();
  }

  broadcastCockpitTelemetry(null, true);
  showToast(
    '計器モニタを起動しました！iPad (SideCar) やサブ画面へドラッグして前面展望 (V) で遊べます',
    4800
  );
}

if (btnPopoutPanel) {
  btnPopoutPanel.addEventListener('click', () => {
    openInstrumentPanel();
    btnPopoutPanel.blur();
  });
}
if (btnHomePopoutPanel) {
  btnHomePopoutPanel.addEventListener('click', () => {
    openInstrumentPanel();
    btnHomePopoutPanel.blur();
  });
}

let isExternalPanelFocused = false;

function handleIncomingCockpitMessage(data) {
  if (!data || typeof data !== 'object') return;

  if (data.type === 'panel-hello') {
    isPanelConnected = true;
    syncPanelButton();
    broadcastCockpitTelemetry(null, true);
    return;
  }

  if (data.type === 'panel-bye') {
    isPanelConnected = false;
    isExternalPanelFocused = false;
    syncPanelButton();
    return;
  }

  if (data.type === 'panel-focus') {
    isExternalPanelFocused = Boolean(data.focused);
    return;
  }

  if (data.type === 'cmd') {
    if (!isPanelConnected) {
      isPanelConnected = true;
      syncPanelButton();
    }
    if (data.action === 'dengoStartDown') {
      if (!isDrivingStarted && !isControllerModalOpen()) {
        startDrivingSession();
      }
      return;
    }
    if (data.action === 'dengoAction') {
      executeControllerAction(data.dengoAction, data.buttonKey);
      return;
    }
    if (!isDrivingStarted) {
      return;
    }
    sound.init();

    switch (data.action) {
      case 'setNotch': {
        const idx = Number(data.index);
        if (Number.isInteger(idx) && idx >= 0 && idx < NOTCH_STEPS.length) {
          applyControllerNotch(idx, { initialSync: Boolean(data.initialSync) });
        }
        break;
      }
      case 'pullHandle': {
        const res = physics.pullHandle();
        sound.setEbBuzzerActive(false);
        if (res.blockedByDoor) {
          showToast('戸閉保安作動中：扉を閉めてから力行してください', 2600);
        } else if (res.changed) {
          syncNotchHud();
          broadcastCockpitTelemetry(null, true);
        }
        break;
      }
      case 'pushHandle': {
        const res = physics.pushHandle();
        sound.setEbBuzzerActive(false);
        if (res.changed) {
          syncNotchHud();
          broadcastCockpitTelemetry(null, true);
        }
        break;
      }
      case 'setNeutral': {
        const res = physics.setNeutral();
        sound.setEbBuzzerActive(false);
        if (res.changed) {
          syncNotchHud();
          broadcastCockpitTelemetry(null, true);
        }
        break;
      }
      case 'applyEB': {
        const res = physics.applyEmergencyBrake();
        sound.setEbBuzzerActive(false);
        if (res.changed) {
          syncNotchHud();
          broadcastCockpitTelemetry(null, true);
          showToast('非常ブレーキ (EB) 投入', 2200);
        }
        break;
      }
      case 'ebReset':
        handleEbReset();
        break;
      case 'horn':
        physics.notifyDriverActivity();
        sound.setEbBuzzerActive(false);
        sound.playHorn();
        break;
      case 'toggleDoors':
        handleDoorToggle();
        break;
      case 'melody':
        handleDepartureMelody();
        break;
      case 'toggleWorld':
        setTheWorld(!isTheWorldActive);
        break;
      case 'toggleWeather':
        applyWeatherMode(atmosphere.weatherMode === 'rain' ? 'clear' : 'rain');
        break;
      case 'toggleWiper':
        handleToggleWiper();
        break;
      case 'toggleBeam':
        handleToggleBeam();
        break;
      case 'toggleSnowBrake':
        handleToggleSnowBrake();
        break;
      default:
        break;
    }
  }
}

if (cockpitChannel) {
  cockpitChannel.onmessage = (ev) => handleIncomingCockpitMessage(ev.data);
}
window.addEventListener('message', (ev) => handleIncomingCockpitMessage(ev.data));

// URL に ?panel=1 が指定されている場合は、この画面自体を SideCar 用計器パネル専用モードとして起動！
if (new URLSearchParams(window.location.search).get('panel') === '1') {
  mountCockpitPanelIntoDocument(document, window);
}

// --- ツールバー＆クイック操作イベント ---
hudJumpSelect.addEventListener('change', (e) => {
  const targetD = Number(e.target.value);
  if (!Number.isNaN(targetD)) {
    const zone = route.getTrackZoneAt(targetD);
    if (isTheWorldActive) {
      const frame = route.getFrameAt(targetD);
      camera.position.copy(frame.position).add(new THREE.Vector3(0, 6.2, 0));
      specYaw = Math.atan2(-frame.tangent.x, -frame.tangent.z);
      specPitch = -0.22;
      camera.rotation.order = 'YXZ';
      camera.rotation.set(specPitch, specYaw, 0);
      showToast(`自由カメラを ${zone.label} (${(targetD / 1000).toFixed(1)} km) へ移動しました`, 2800);
    } else {
      physics.reset(targetD);
      announcements.reset(targetD);
      wasMovingSinceStop = false;
      sound.stopDepartureMelody();
      sound.setAtsChimeActive(false);
      sound.setEbBuzzerActive(false);
      syncNotchHud();
      syncDoorButton();
      broadcastCockpitTelemetry(null, true);
      showToast(`${zone.label} (${(targetD / 1000).toFixed(1)} km) へ移動しました`, 3000);
    }
  }
  e.target.value = '';
  e.target.blur();
});

hudAtmosphereSelect.addEventListener('change', (e) => {
  atmosphere.applyPreset(e.target.value);
  e.target.blur();
});

function handleToggleWeather() {
  sound.init();
  applyWeatherMode(atmosphere.weatherMode === 'rain' ? 'clear' : 'rain');
}
if (btnToggleWeather) {
  btnToggleWeather.addEventListener('click', () => {
    handleToggleWeather();
    btnToggleWeather.blur();
  });
}

function handleToggleWiper() {
  sound.init();
  physics.notifyDriverActivity();
  sound.setEbBuzzerActive(false);
  const active = cabView.toggleWiper();
  sound.playWiperBlade(1);
  syncWeatherAndLightButtons();
  showToast(active ? 'フロントワイパー：動作開始 (Y)' : 'フロントワイパー：停止・格納 (Y)', 2200);
}
if (btnToggleWiper) {
  btnToggleWiper.addEventListener('click', () => {
    handleToggleWiper();
    btnToggleWiper.blur();
  });
}

function handleToggleBeam() {
  sound.init();
  physics.notifyDriverActivity();
  sound.setEbBuzzerActive(false);
  const mode = cabView.toggleHeadlightBeam();
  syncWeatherAndLightButtons();
  broadcastCockpitTelemetry(null, true);
  showToast(
    mode === 'high' ? '前照灯：ハイビーム（遠方照射）' : '前照灯：ロービーム（対向列車すれ違い減光）',
    2200
  );
}
if (btnToggleBeam) {
  btnToggleBeam.addEventListener('click', () => {
    handleToggleBeam();
    btnToggleBeam.blur();
  });
}

function handleToggleSnowBrake() {
  sound.init();
  const on = physics.toggleSnowBrake();
  sound.setEbBuzzerActive(false);
  broadcastCockpitTelemetry(null, true);
  showToast(on ? '耐雪ブレーキ：ON（制輪子予熱圧保持）' : '耐雪ブレーキ：OFF', 2400);
}

function handleEbReset() {
  sound.init();
  const res = physics.resetEbDevice();
  cabView.triggerEbResetPress();
  sound.setEbBuzzerActive(false);
  sound.playEbResetSwitch();
  announcements.onEbEvent({ type: 'reset' });
  broadcastCockpitTelemetry(null, true);
  if (res.wasActive) {
    showToast('EB装置リセット完了', 1800);
  } else {
    showToast('EBリセットボタン確認（60秒タイマークリア）', 1500);
  }
}

function handleToggleView() {
  if (isTheWorldActive) setTheWorld(false, { silentToast: true });
  const mode = cabView.toggleViewMode();
  btnToggleView.textContent = mode === 'cab' ? '視点: 運転席' : '視点: 前面展望';
  if (mode === 'front') {
    if (isPanelConnected) {
      showToast('前面展望モード（別窓計器パネルとリアルタイム同期中）', 3000);
    } else {
      showToast('前面展望モード — Pキーまたは「別窓計器」でSideCar用計器パネルを開けます', 4200);
    }
  }
}
btnToggleView.addEventListener('click', handleToggleView);

function handleToggleMute() {
  sound.init();
  sound.setMuted(!sound.isMuted);
  if (sound.isMuted) announcements.cancelAll();
  btnToggleMute.textContent = sound.isMuted ? '音: OFF' : '音: ON';
}
btnToggleMute.addEventListener('click', handleToggleMute);

function setHudVisibility(visible) {
  isHudVisible = visible;
  hudLayer.classList.toggle('hidden', !visible);
  btnRestoreHud.classList.toggle('hidden', visible);
}
btnToggleHud.addEventListener('click', () => setHudVisibility(false));
btnRestoreHud.addEventListener('click', () => setHudVisibility(true));

btnHorn.addEventListener('click', () => {
  sound.init();
  physics.notifyDriverActivity();
  sound.setEbBuzzerActive(false);
  sound.playHorn();
});

function handleDepartureMelody() {
  sound.init();
  if (isTheWorldActive) return;
  const platSt = physics.getCurrentStationAtPlatform();
  if (sound.isMelodyPlaying) {
    sound.stopDepartureMelody();
    if (platSt) {
      announcements.onMelodyOff(platSt);
    } else {
      showToast('発車メロディを停止しました', 1800);
    }
    return;
  }
  let targetSt = platSt;
  if (!targetSt) {
    let bestDist = Infinity;
    for (const st of STATIONS) {
      const distDiff = Math.abs(physics.distance - st.stopDistance);
      if (distDiff < bestDist) {
        bestDist = distDiff;
        targetSt = st;
      }
    }
  }
  const stId = targetSt ? targetSt.id : 'nippori';
  const stName = targetSt ? targetSt.nameKanji : '日暮里';
  const melodyTitle = sound.getMelodyTitle(stId);
  sound.playDepartureMelody(stId);
  showToast(`♪ ${stName}駅『${melodyTitle}』再生中（もう一度 F で戸閉放送 / D で戸閉）`, 3800);
}
if (btnMelody) {
  btnMelody.addEventListener('click', handleDepartureMelody);
}

function handleDoorToggle() {
  sound.init();
  const res = physics.toggleDoors();
  sound.setEbBuzzerActive(false);
  if (!res.toggled) {
    showToast('走行中は扉を開閉できません（停車後に操作してください）', 2500);
    return;
  }
  const platSt = physics.getCurrentStationAtPlatform();
  if (!res.doorsOpen) {
    sound.stopDepartureMelody();
    if (platSt) {
      announcements.onDoorsClosing(platSt);
    }
    // 物理コントローラー接続時：戸閉完了時に物理ハンドルが N 以下ならその位置へ同期、力行側なら EB ゼロノッチ保護を維持
    if (dengo.connected && dengo.confirmedNotchIndex !== null) {
      if (dengo.confirmedNotchIndex <= NEUTRAL_INDEX) {
        physics.notchIndex = dengo.confirmedNotchIndex;
        isZeroNotchLocked = false;
      } else {
        physics.notchIndex = 0; // EB 保持
        isZeroNotchLocked = true;
      }
    } else {
      isZeroNotchLocked = false;
    }
  }
  sound.playDoorChime(res.doorsOpen);
  syncDoorButton();
  syncNotchHud();
  broadcastCockpitTelemetry(null, true);
  if (res.doorsOpen) {
    showToast('客室扉を開けました（扉開中は絶対EBロック作動 — F/SELECTで駅メロ・D/Cで閉扉）', 3200);
  } else if (isZeroNotchLocked) {
    showToast('戸閉完了（物理ハンドルが力行位置にあるためEB保持中 — 一度 N 以下へ戻してください）', 3800);
  } else {
    showToast('戸閉完了 — 発車可能です', 2600);
  }
}
btnDoors.addEventListener('click', handleDoorToggle);

// =========================================================================
// 『電車でGO!』専用コントローラー（ELECOM JC-PS101USV / USBマスコン）統合制御
//   - ハンドル操作音は物理コントローラー自体の打鍵音に委ねるため、合成クリック音は一切鳴らさない
//   - ホーム画面中はテストベンチ表示のみ更新し、車両のノッチ・物理には一切影響させない
//   - 運転中の扉開時は絶対EBロック (index 0) を厳守
// =========================================================================

function isControllerModalOpen() {
  return Boolean(controllerModal && !controllerModal.classList.contains('hidden'));
}

function applyControllerNotch(targetIdx, { initialSync = false } = {}) {
  if (!Number.isInteger(targetIdx) || targetIdx < 0 || targetIdx >= NOTCH_STEPS.length) return;

  // ホーム画面でガチャガチャ動作確認している間は車両側ノッチを一切動かさない！
  if (!isDrivingStarted) return;

  physics.notifyDriverActivity();
  sound.setEbBuzzerActive(false);
  announcements.onEbEvent({ type: 'reset' });

  // 扉開中は絶対EB (index 0) ロック！
  if (physics.doorsOpen) {
    if (physics.notchIndex !== 0) {
      physics.notchIndex = 0;
      syncNotchHud();
      broadcastCockpitTelemetry(null, true);
    }
    if (targetIdx !== 0 && !initialSync) {
      showToast('戸開EBロック中：扉が開いている間は非常ブレーキ (EB) で固定されます', 2600);
    }
    return;
  }

  // ゼロノッチ安全インターロック（戸閉時や運転開始時にハンドルが P1〜P5 にあった場合、一度 N 以下へ戻すまで保護）
  if (isZeroNotchLocked) {
    if (targetIdx <= NEUTRAL_INDEX) {
      isZeroNotchLocked = false;
    } else {
      if (!initialSync) {
        showToast('ゼロノッチ安全ロック中：ハンドルを一度 N またはブレーキへ戻してください', 2600);
      }
      return;
    }
  }

  if (physics.notchIndex !== targetIdx) {
    physics.notchIndex = targetIdx;
    syncNotchHud();
    broadcastCockpitTelemetry(null, true);
    if (targetIdx === 0 && !initialSync) {
      showToast('非常ブレーキ (EB) 投入', 2200);
    }
  }
}

function executeControllerAction(actionId) {
  // モーダル表示中またはホーム画面中は運転操作（警笛・ドア等）を発火させない（運転開始は START ボタン専用）
  if (isControllerModalOpen() || !isDrivingStarted) return;

  sound.init();
  switch (actionId) {
    case 'horn_elec':
      physics.notifyDriverActivity();
      sound.setEbBuzzerActive(false);
      announcements.onEbEvent({ type: 'reset' });
      sound.playHorn('elec');
      break;
    case 'horn_air':
      physics.notifyDriverActivity();
      sound.setEbBuzzerActive(false);
      announcements.onEbEvent({ type: 'reset' });
      sound.playHorn('air');
      break;
    case 'context_door_eb':
      if (physics.ebWarningActive || physics.ebBrakeActive || physics.speedKmh > 0.4) {
        handleEbReset();
      } else {
        handleDoorToggle();
      }
      break;
    case 'doors':
      handleDoorToggle();
      break;
    case 'eb_reset':
      handleEbReset();
      break;
    case 'melody':
      handleDepartureMelody();
      break;
    case 'view_toggle':
      handleToggleView();
      break;
    case 'the_world':
      setTheWorld(!isTheWorldActive);
      break;
    case 'reset_look':
      if (isTheWorldActive) {
        specPitch = 0;
      } else {
        cabView.resetLookOffset();
        showToast('視点を正面へリセットしました', 1600);
      }
      break;
    case 'wiper':
      handleToggleWiper();
      break;
    case 'headlight':
      handleToggleBeam();
      break;
    case 'snow_brake':
      handleToggleSnowBrake();
      break;
    default:
      break;
  }
}

const ctrlNotchCellEls = [];
if (ctrlLiveNotches) {
  NOTCH_STEPS.forEach((step) => {
    const cell = document.createElement('div');
    cell.className = `ctrl-notch-cell type-${step.type}`;
    cell.textContent = step.id;
    ctrlLiveNotches.appendChild(cell);
    ctrlNotchCellEls.push(cell);
  });
}

const homeNotchCellEls = [];
if (homeLiveNotches) {
  NOTCH_STEPS.forEach((step) => {
    const cell = document.createElement('div');
    cell.className = `ctrl-notch-cell type-${step.type}`;
    cell.textContent = step.id;
    homeLiveNotches.appendChild(cell);
    homeNotchCellEls.push(cell);
  });
}

const ctrlLampEls = {};
if (ctrlLiveButtons) {
  ctrlLiveButtons.querySelectorAll('[data-lamp]').forEach((el) => {
    ctrlLampEls[el.dataset.lamp] = el;
  });
}

const homeLampEls = {};
if (homeLiveButtons) {
  homeLiveButtons.querySelectorAll('[data-home-lamp]').forEach((el) => {
    homeLampEls[el.dataset.homeLamp] = el;
  });
}

const dengo = new DenGoControllerManager({
  onNotchChange: (idx, _id, meta) => {
    applyControllerNotch(idx, { initialSync: Boolean(meta?.initialSync) });
  },
  onAction: (actionId) => {
    executeControllerAction(actionId);
  },
  onStartButtonDown: () => {
    // 独立メニュー画面での決定・段階遷移・出発進行は START ボタンに連動！
    if (!isDrivingStarted && !isControllerModalOpen()) {
      return handleHomePrimaryConfirm();
    }
    return false;
  },
  onConnectionChange: (info) => {
    if (info.connected && isDrivingStarted) {
      showToast(`コントローラー接続: ${info.id}`, 3200);
    }
    const diag = dengo.getDiagnostics();
    syncControllerBadges(diag);
    syncHomeTestBench(diag);
  },
});

function populateControllerSelects() {
  if (ctrlProfileSelect) {
    ctrlProfileSelect.innerHTML = '';
    for (const p of CONTROLLER_PROFILES) {
      const opt = document.createElement('option');
      opt.value = p.id;
      opt.textContent = p.label;
      ctrlProfileSelect.appendChild(opt);
    }
    ctrlProfileSelect.value = dengo.profile;
    ctrlProfileSelect.addEventListener('change', (e) => {
      dengo.setProfile(e.target.value);
      syncControllerModalMonitor(dengo.getDiagnostics());
    });
  }

  if (ctrlBrakeCurveSelect) {
    ctrlBrakeCurveSelect.innerHTML = '';
    for (const m of BRAKE_CURVE_MODES) {
      const opt = document.createElement('option');
      opt.value = m.id;
      opt.textContent = m.label;
      ctrlBrakeCurveSelect.appendChild(opt);
    }
    ctrlBrakeCurveSelect.value = dengo.brakeCurveMode;
    ctrlBrakeCurveSelect.addEventListener('change', (e) => {
      dengo.setBrakeCurveMode(e.target.value);
    });
  }

  if (ctrlRemapGrid) {
    ctrlRemapGrid.querySelectorAll('select[data-ctrl-btn]').forEach((sel) => {
      const key = sel.dataset.ctrlBtn;
      sel.innerHTML = '';
      for (const act of BUTTON_ACTIONS) {
        const opt = document.createElement('option');
        opt.value = act.id;
        opt.textContent = act.label;
        sel.appendChild(opt);
      }
      sel.value = dengo.buttonMap[key] || 'none';
      sel.addEventListener('change', (e) => {
        dengo.setButtonAction(key, e.target.value);
      });
    });
  }

  if (btnCtrlWebHid && !dengo.isWebHidSupported()) {
    btnCtrlWebHid.classList.add('hidden');
  }
}
populateControllerSelects();

let _lastBadgeSummaryKey = '';
let _prevHomeSelectHeld = false;

function syncFreerunMasconSafety(diag) {
  if (!freerunMasconSafety) return;
  if (!diag.connected) {
    freerunMasconSafety.classList.remove('warn');
    freerunMasconSafety.textContent =
      'キーボード操作 または USBマスコン自動認識待機中（初期ノッチ B4）';
    return;
  }
  const idx = diag.confirmedNotchIndex;
  const notchStr = diag.confirmedNotchId || '---';
  if (idx !== null && idx > NEUTRAL_INDEX) {
    freerunMasconSafety.classList.add('warn');
    freerunMasconSafety.textContent = `注意：物理ハンドルが力行位置 (${notchStr}) です — 出発前にブレーキまたは N へ戻してください`;
  } else {
    freerunMasconSafety.classList.remove('warn');
    freerunMasconSafety.textContent = `専用マスコン接続確認OK（現在位置: ${notchStr}）— STARTボタンで出発進行`;
  }
}

function syncControllerBadges(diag) {
  const notchStr = diag.confirmedNotchId || '---';
  const summaryKey = `${diag.connected}|${diag.id}|${notchStr}|${diag.resolvedProfile}`;
  if (summaryKey === _lastBadgeSummaryKey) return;
  _lastBadgeSummaryKey = summaryKey;

  if (startCtrlBadge) {
    startCtrlBadge.classList.toggle('connected', diag.connected);
    if (diag.connected) {
      const shortName = diag.id.length > 36 ? `${diag.id.slice(0, 36)}…` : diag.id;
      startCtrlBadge.textContent = `接続中: ${shortName} ｜ 物理位置: ${notchStr}`;
    } else {
      startCtrlBadge.textContent =
        'マスコン未検出 — USB接続後、ボタンを押すかハンドルを動かすと自動認識します';
    }
  }

  if (homeDockNotch) {
    homeDockNotch.classList.toggle('connected', diag.connected);
    homeDockNotch.textContent = diag.connected ? notchStr : '未接続';
  }

  syncFreerunMasconSafety(diag);

  if (btnOpenCtrlHud) {
    btnOpenCtrlHud.classList.toggle('ctrl-connected', diag.connected);
    btnOpenCtrlHud.textContent = diag.connected ? `マスコン: ${notchStr}` : 'マスコン設定';
  }
}

function syncHomeTestBench(diag) {
  if (isDrivingStarted) {
    _prevHomeSelectHeld = false;
    return;
  }
  const selectNow = Boolean(diag.connected && diag.buttonsHeld?.select);
  if (selectNow && !_prevHomeSelectHeld && !isControllerModalOpen() && currentHomePage !== 'controller') {
    setHomePage('controller');
  }
  _prevHomeSelectHeld = selectNow;

  if (homeLiveNotchBadge) {
    homeLiveNotchBadge.textContent = diag.confirmedNotchId || '---';
  }
  if (homeDockNotch) {
    homeDockNotch.classList.toggle('connected', diag.connected);
    homeDockNotch.textContent = diag.connected ? diag.confirmedNotchId || '---' : '未接続';
  }
  syncFreerunMasconSafety(diag);

  const activeIdx =
    diag.confirmedNotchIndex !== null ? diag.confirmedNotchIndex : diag.rawNotchIndex;
  for (let i = 0; i < homeNotchCellEls.length; i++) {
    homeNotchCellEls[i].classList.toggle('active', diag.connected && i === activeIdx);
  }
  for (const key of ['a', 'b', 'c', 'select', 'start']) {
    if (homeLampEls[key]) {
      homeLampEls[key].classList.toggle('active', Boolean(diag.connected && diag.buttonsHeld?.[key]));
    }
  }
}

function renderCalibrationWizardUi() {
  const st = dengo.getCalibrationStatus();
  if (!ctrlCalIdle || !ctrlCalWizard || !ctrlCalPrompt) return;

  if (!st.active) {
    ctrlCalIdle.classList.remove('hidden');
    ctrlCalWizard.classList.add('hidden');
    if (ctrlProfileSelect) ctrlProfileSelect.value = dengo.profile;
    return;
  }

  ctrlCalIdle.classList.add('hidden');
  ctrlCalWizard.classList.remove('hidden');

  if (st.mode === 'notches') {
    ctrlCalPrompt.textContent = `【ハンドル学習 ${st.stepIndex + 1} / ${st.totalSteps}】物理ハンドルを「${st.targetLabel}」の位置に止め、［この位置を記録］または Enter キーを押してください`;
    btnCalCapture?.classList.remove('hidden');
  } else {
    ctrlCalPrompt.textContent = `【ボタン学習 ${st.stepIndex + 1} / ${st.totalSteps}】コントローラーの「${st.targetLabel}」を1回押してください（押すと自動で次へ進みます）`;
    btnCalCapture?.classList.add('hidden');
  }
}

dengo.calibrationWizard.onButtonStepUpdate = (st) => {
  renderCalibrationWizardUi();
  if (!st.active) {
    showToast('ボタン5種 (A / B / C / SELECT / START) の実機学習を保存しました！', 3200);
  }
};

function syncControllerModalMonitor(diag) {
  if (!isControllerModalOpen()) return;

  if (ctrlModalStatus) {
    ctrlModalStatus.classList.toggle('connected', diag.connected);
    if (diag.connected) {
      ctrlModalStatus.textContent = `接続中 [${diag.source.toUpperCase()}]: ${diag.id} （適用方式: ${diag.resolvedProfile}）`;
    } else {
      ctrlModalStatus.textContent =
        '未検出 — コントローラー→JC-PS101USV→USBハブ→Macを接続し、A / B / START のいずれかを押してください';
    }
  }

  if (ctrlLiveNotchBadge) {
    ctrlLiveNotchBadge.textContent = diag.confirmedNotchId || '---';
  }

  const activeIdx =
    diag.confirmedNotchIndex !== null ? diag.confirmedNotchIndex : diag.rawNotchIndex;
  for (let i = 0; i < ctrlNotchCellEls.length; i++) {
    ctrlNotchCellEls[i].classList.toggle('active', i === activeIdx);
  }

  for (const key of ['a', 'b', 'c', 'select', 'start']) {
    if (ctrlLampEls[key]) {
      ctrlLampEls[key].classList.toggle('active', Boolean(diag.buttonsHeld?.[key]));
    }
  }

  if (ctrlRawDebug) {
    const bBin =
      diag.brakeCode !== null && diag.brakeCode !== undefined
        ? `${diag.brakeCode} (${diag.brakeCode.toString(2).padStart(4, '0')})`
        : '--';
    const axesStr = (diag.axes || []).map((v) => (v >= 0 ? `+${v.toFixed(2)}` : v.toFixed(2))).join(', ');
    const zoneLabel = diag.masconZone === 'HIGH' ? 'P4側' : 'N側';
    ctrlRawDebug.textContent = `Pressed: [${(diag.pressedIndices || []).join(', ')}] ｜ Axes: [${axesStr}] ｜ Brake4bit: ${bBin} ｜ Mascon: ${diag.powerPat || '--'} (${diag.dpadSource || '--'} / Zone:${zoneLabel})`;
  }
}

function openControllerModal() {
  if (!controllerModal) return;
  controllerModal.classList.remove('hidden');
  renderCalibrationWizardUi();
  syncControllerModalMonitor(dengo.getDiagnostics());
}

function closeControllerModal() {
  if (!controllerModal) return;
  dengo.cancelCalibration();
  renderCalibrationWizardUi();
  controllerModal.classList.add('hidden');
}

btnOpenCtrlStart?.addEventListener('click', openControllerModal);
btnOpenCtrlHud?.addEventListener('click', () => {
  openControllerModal();
  btnOpenCtrlHud.blur();
});
btnCloseCtrlModal?.addEventListener('click', closeControllerModal);
controllerModal?.addEventListener('click', (e) => {
  if (e.target === controllerModal) closeControllerModal();
});

function handleResetMasconZone() {
  dengo.resetMasconZoneToNeutral();
  const diag = dengo.update(performance.now());
  syncControllerBadges(diag);
  syncHomeTestBench(diag);
  syncControllerModalMonitor(diag);
  if (isDrivingStarted) {
    showToast('N / P4 ゾーン判定を「N（切）側」へ基準補正しました', 2200);
  }
}

btnHomeResetZone?.addEventListener('click', handleResetMasconZone);
btnCtrlResetZone?.addEventListener('click', handleResetMasconZone);

btnCtrlSyncNow?.addEventListener('click', () => {
  dengo.syncCurrentNotchNow();
  showToast('物理ハンドルの現在位置へ再同期しました', 2000);
});

btnCtrlWebHid?.addEventListener('click', async () => {
  try {
    const name = await dengo.connectWebHid();
    if (name) {
      showToast(`WebHID 直接接続に成功しました: ${name}`, 3400);
      syncControllerModalMonitor(dengo.update(performance.now()));
    }
  } catch (err) {
    showToast(`WebHID 接続エラー: ${err?.message || err}`, 4200);
  }
});

function handleCaptureNotchCalibrationStep() {
  const res = dengo.captureCalibrationNotchStep();
  if (res?.error === 'no_controller') {
    showToast('コントローラーが認識されていません。先にボタンを押して認識させてください。', 3200);
    return;
  }
  renderCalibrationWizardUi();
  if (res?.completed) {
    showToast('ハンドル全15段 (EB〜P5) の実機キャリブレーションが完了しました！', 3800);
  }
}

btnCalNotches?.addEventListener('click', () => {
  if (!dengo.connected) {
    showToast('先にコントローラーのボタンを押して接続を認識させてください', 3000);
    return;
  }
  dengo.startHandleCalibration();
  renderCalibrationWizardUi();
});

btnCalButtons?.addEventListener('click', () => {
  if (!dengo.connected) {
    showToast('先にコントローラーのボタンを押して接続を認識させてください', 3000);
    return;
  }
  dengo.startButtonCalibration();
  renderCalibrationWizardUi();
});

btnCalReset?.addEventListener('click', () => {
  dengo.resetCalibration();
  renderCalibrationWizardUi();
  syncControllerModalMonitor(dengo.getDiagnostics());
  showToast('キャリブレーション学習データをリセットし、自動判定モードに戻しました', 2800);
});

btnCalCapture?.addEventListener('click', handleCaptureNotchCalibrationStep);
btnCalCancel?.addEventListener('click', () => {
  dengo.cancelCalibration();
  renderCalibrationWizardUi();
});

function pollControllerInput(nowMs = performance.now()) {
  // 別窓 (panel.html) にOSフォーカスがある場合のみ別窓側のリレーに委ねて二重発火を防止
  if (isExternalPanelFocused && typeof document.hasFocus === 'function' && !document.hasFocus()) {
    return;
  }
  const diag = dengo.update(nowMs);
  syncControllerBadges(diag);
  syncHomeTestBench(diag);
  if (isControllerModalOpen()) {
    syncControllerModalMonitor(diag);
  }
}

// --- キーボード操作（ワンハンドル直感キー ＆ 360°視点キー ＆ ザ・ワールド自由移動） ---
const SPEC_KEYS = new Set([
  'KeyW',
  'KeyA',
  'KeyS',
  'KeyD',
  'KeyE',
  'KeyQ',
  'KeyC',
  'Space',
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'ShiftLeft',
  'ShiftRight',
  'AltLeft',
  'AltRight',
]);

window.addEventListener('keydown', (e) => {
  // コントローラー設定モーダル表示中のキー操作（Escで閉じる、Enterでノッチ学習記録）
  if (isControllerModalOpen()) {
    if (e.code === 'Escape') {
      e.preventDefault();
      if (dengo.calibrationWizard.active) {
        dengo.cancelCalibration();
        renderCalibrationWizardUi();
      } else {
        closeControllerModal();
      }
      return;
    }
    if (
      (e.code === 'Enter' || e.code === 'Space') &&
      dengo.calibrationWizard.active &&
      dengo.calibrationWizard.mode === 'notches'
    ) {
      e.preventDefault();
      handleCaptureNotchCalibrationStep();
      return;
    }
    return;
  }

  if (!isDrivingStarted) {
    if (e.code === 'Escape' && currentHomePage !== 'title') {
      e.preventDefault();
      if (currentHomePage === 'menu') {
        setHomePage('title');
      } else {
        setHomePage('menu');
      }
      return;
    }
    if (
      (e.code === 'ArrowUp' || e.code === 'ArrowDown') &&
      !(e.target && e.target.tagName === 'SELECT')
    ) {
      if (currentHomePage === 'menu') {
        e.preventDefault();
        const keys = ['freerun', 'missions', 'controller', 'garage', 'sidecar'];
        const cur = Math.max(0, keys.indexOf(selectedMenuModeKey));
        const next = (cur + (e.code === 'ArrowDown' ? 1 : keys.length - 1)) % keys.length;
        setMenuModeHighlight(keys[next]);
        return;
      }
      if (currentHomePage === 'missions') {
        e.preventDefault();
        const mKeys = ['m01', 'm02', 'm03', 'm04', 'm05'];
        const cur = Math.max(0, mKeys.indexOf(selectedMissionId));
        const next = (cur + (e.code === 'ArrowDown' ? 1 : mKeys.length - 1)) % mKeys.length;
        applyMissionPreset(mKeys[next]);
        return;
      }
    }
    if (
      e.code === 'Enter' &&
      !(e.target && (e.target.tagName === 'SELECT' || e.target.tagName === 'BUTTON'))
    ) {
      e.preventDefault();
      handleHomePrimaryConfirm();
    }
    return;
  }

  if (e.target && (e.target.tagName === 'SELECT' || e.target.tagName === 'INPUT')) {
    return;
  }

  // 時間停止＋スペクテイター切替 (T) / 解除 (Esc)
  if (e.code === 'KeyT' && !e.repeat) {
    e.preventDefault();
    setTheWorld(!isTheWorldActive);
    return;
  }
  if (e.code === 'Escape' && isTheWorldActive) {
    e.preventDefault();
    setTheWorld(false);
    return;
  }

  // 別窓計器パネル (P)・天候(R)・時間帯切替・HUD非表示は時間停止中でも共通利用可能
  if (e.code === 'KeyP' && !e.repeat) {
    e.preventDefault();
    openInstrumentPanel();
    return;
  }
  if (e.code === 'KeyR' && !e.repeat) {
    e.preventDefault();
    handleToggleWeather();
    return;
  }
  if (e.code === 'Tab') {
    e.preventDefault();
    setHudVisibility(!isHudVisible);
    return;
  }
  if (e.code === 'Digit1') {
    atmosphere.applyPreset('magic_hour');
    hudAtmosphereSelect.value = 'magic_hour';
    return;
  }
  if (e.code === 'Digit2') {
    atmosphere.applyPreset('golden_hour');
    hudAtmosphereSelect.value = 'golden_hour';
    return;
  }
  if (e.code === 'Digit3') {
    atmosphere.applyPreset('twilight');
    hudAtmosphereSelect.value = 'twilight';
    return;
  }

  // ザ・ワールド発動中は運転キーを遮断し、スペクテイター移動キーのみ受付
  if (isTheWorldActive) {
    if (SPEC_KEYS.has(e.code)) {
      e.preventDefault();
      heldKeys.add(e.code);
    }
    return;
  }

  // 運転中の 360° キーボード見回し（← / → で水平360°回転、Shift + ↑ / ↓ で上下チルト、C で正面リセット）
  if (
    e.code === 'ArrowLeft' ||
    e.code === 'ArrowRight' ||
    e.code === 'ShiftLeft' ||
    e.code === 'ShiftRight'
  ) {
    e.preventDefault();
    heldKeys.add(e.code);
    return;
  }
  if ((e.code === 'ArrowUp' || e.code === 'ArrowDown') && e.shiftKey) {
    e.preventDefault();
    heldKeys.add(e.code);
    return;
  }
  if (e.code === 'KeyC' && !e.repeat) {
    e.preventDefault();
    cabView.resetLookOffset();
    showToast('視点を正面へリセットしました', 1600);
    return;
  }

  switch (e.code) {
    case 'KeyS':
    case 'ArrowDown':
    case 'KeyZ': {
      e.preventDefault();
      isZeroNotchLocked = false;
      const res = physics.pullHandle();
      sound.setEbBuzzerActive(false);
      announcements.onEbEvent({ type: 'reset' });
      if (res.blockedByDoor) {
        syncNotchHud();
        broadcastCockpitTelemetry(null, true);
        showToast('戸開EBロック中：扉が開いている間は非常ブレーキ (EB) で固定されます', 2600);
      } else if (res.changed) {
        syncNotchHud();
        broadcastCockpitTelemetry(null, true);
      }
      break;
    }
    case 'KeyW':
    case 'ArrowUp':
    case 'KeyQ':
    case 'Period': {
      e.preventDefault();
      isZeroNotchLocked = false;
      const res = physics.pushHandle();
      sound.setEbBuzzerActive(false);
      announcements.onEbEvent({ type: 'reset' });
      if (res.blockedByDoor) {
        syncNotchHud();
        broadcastCockpitTelemetry(null, true);
        showToast('戸開EBロック中：扉が開いている間は非常ブレーキ (EB) で固定されます', 2600);
      } else if (res.changed) {
        syncNotchHud();
        broadcastCockpitTelemetry(null, true);
      }
      break;
    }
    case 'Space':
    case 'KeyN': {
      e.preventDefault();
      isZeroNotchLocked = false;
      const res = physics.setNeutral();
      sound.setEbBuzzerActive(false);
      announcements.onEbEvent({ type: 'reset' });
      if (res.blockedByDoor) {
        syncNotchHud();
        broadcastCockpitTelemetry(null, true);
        showToast('戸開EBロック中：扉が開いている間は非常ブレーキ (EB) で固定されます', 2600);
      } else if (res.changed) {
        syncNotchHud();
        broadcastCockpitTelemetry(null, true);
      }
      break;
    }
    case 'Backspace':
    case 'KeyE':
    case 'Slash': {
      e.preventDefault();
      const res = physics.applyEmergencyBrake();
      sound.setEbBuzzerActive(false);
      announcements.onEbEvent({ type: 'reset' });
      if (res.changed) {
        syncNotchHud();
        broadcastCockpitTelemetry(null, true);
        showToast('非常ブレーキ (EB) 投入', 2200);
      }
      break;
    }
    case 'KeyX': {
      if (!e.repeat) {
        e.preventDefault();
        handleEbReset();
      }
      break;
    }
    case 'KeyH':
    case 'Enter': {
      e.preventDefault();
      physics.notifyDriverActivity();
      sound.setEbBuzzerActive(false);
      announcements.onEbEvent({ type: 'reset' });
      sound.playHorn(e.shiftKey ? 'elec' : 'air');
      break;
    }
    case 'KeyF': {
      e.preventDefault();
      handleDepartureMelody();
      break;
    }
    case 'KeyD': {
      e.preventDefault();
      handleDoorToggle();
      break;
    }
    case 'KeyV': {
      e.preventDefault();
      handleToggleView();
      break;
    }
    case 'KeyM': {
      e.preventDefault();
      handleToggleMute();
      break;
    }
    case 'KeyY': {
      if (!e.repeat) {
        e.preventDefault();
        handleToggleWiper();
      }
      break;
    }
    case 'KeyL': {
      if (!e.repeat) {
        e.preventDefault();
        handleToggleBeam();
      }
      break;
    }
    case 'KeyB': {
      if (!e.repeat) {
        e.preventDefault();
        handleToggleSnowBrake();
      }
      break;
    }
    default:
      break;
  }
});

window.addEventListener('keyup', (e) => {
  heldKeys.delete(e.code);
});

window.addEventListener('blur', () => {
  heldKeys.clear();
});

// --- 運転台3Dスイッチ（EBリセットボタン等）のクリック判定 ＆ マウスドラッグ 360° 視点回転 ---
let isDraggingLook = false;
let prevPointerX = 0;
let prevPointerY = 0;

canvas.addEventListener('pointerdown', (e) => {
  if (!isTheWorldActive && isDrivingStarted) {
    const rect = canvas.getBoundingClientRect();
    const ndcX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ndcY = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    const hitAction = cabView.raycastCabButton(ndcX, ndcY);
    if (hitAction === 'eb_reset') {
      handleEbReset();
      return;
    }
  }
  isDraggingLook = true;
  prevPointerX = e.clientX;
  prevPointerY = e.clientY;
});

window.addEventListener('pointermove', (e) => {
  if (!isDraggingLook) return;
  const dx = e.clientX - prevPointerX;
  const dy = e.clientY - prevPointerY;
  prevPointerX = e.clientX;
  prevPointerY = e.clientY;
  if (isTheWorldActive) {
    specYaw -= dx * 0.0032;
    specPitch = THREE.MathUtils.clamp(specPitch - dy * 0.0032, -1.52, 1.52);
  } else if (!isDrivingStarted && homeCamMode !== 'cab_preview') {
    homeLookYaw = THREE.MathUtils.clamp(homeLookYaw - dx * 0.0028, -0.68, 0.68);
    homeLookPitch = THREE.MathUtils.clamp(homeLookPitch - dy * 0.0024, -0.32, 0.36);
  } else {
    cabView.addLookOffset(-dx * 0.0032, -dy * 0.0030);
  }
});

window.addEventListener('pointerup', () => {
  isDraggingLook = false;
});

canvas.addEventListener('dblclick', () => {
  if (isTheWorldActive) {
    specPitch = 0;
  } else if (!isDrivingStarted && homeCamMode !== 'cab_preview') {
    homeLookYaw = 0;
    homeLookPitch = 0;
  } else {
    cabView.resetLookOffset();
  }
});

canvas.addEventListener(
  'wheel',
  (e) => {
    if (!isTheWorldActive) return;
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.22 : 1 / 1.22;
    specSpeed = THREE.MathUtils.clamp(specSpeed * factor, 2, 120);
    syncWorldSpeedHud();
  },
  { passive: false }
);

// --- ウィンドウリサイズ対応 ---
window.addEventListener('resize', () => {
  const w = window.innerWidth;
  const h = window.innerHeight;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
  atmosphere.resize(w, h);
});

// --- メインシミュレーション＆レンダリングループ ---
const clock = new THREE.Clock();
let isRenderPaused = false;
const _homeCamPos = new THREE.Vector3();
const _homeLookTarget = new THREE.Vector3();
const _homeRightA = new THREE.Vector3();
const _homeRightB = new THREE.Vector3();
const _homeAtmoPos = new THREE.Vector3();

function updateHomeShowcaseCamera(elapsed, rawDt) {
  const targetZen = isHomeZenMode ? 1.0 : 0.0;
  homeZenBlend = THREE.MathUtils.lerp(homeZenBlend, targetZen, Math.min(1.0, rawDt * 7.5));

  if (homeCamMode === 'cab_preview') {
    if (camera.parent !== cabView.eyeHolder) {
      cabView.eyeHolder.add(camera);
      camera.position.set(0, 0, 0);
    }
    if (cabView.isSpectator) {
      cabView.setSpectatorMode(false);
    }
    return;
  }

  // 外観ショーケース視点：カメラをワールド直下へ配置し、クハE531外装を含む10両フル編成を画面右側62%のオープンスペースへ展開！
  if (camera.parent !== scene) {
    scene.add(camera);
  }
  if (!cabView.isSpectator) {
    cabView.setSpectatorMode(true);
  }

  let camD = selectedStartDistance + 14.5;
  let camLat = -5.4;
  let camY = 2.25;
  let lookD = selectedStartDistance - 3.5;
  let lookLat = THREE.MathUtils.lerp(4.2, 0.8, homeZenBlend);
  let lookY = 2.05;

  if (homeCamMode === 'greencar') {
    // 4・5号車 サロE531形（2階建てグリーン車）を島式ホーム点字ブロック内側のクリアな位置から鑑賞！
    camD = selectedStartDistance - 55.5 + Math.sin(elapsed * 0.16) * 0.65;
    camLat = 2.82;
    camY = 2.18;
    lookD = selectedStartDistance - 82.0;
    lookLat = THREE.MathUtils.lerp(2.15, 0.95, homeZenBlend);
    lookY = 2.32;
  } else if (homeCamMode === 'corridor') {
    // 日暮里北端上空から全14線並走コリドー・新幹線地下抗口・京成高架駅を一望！
    camD = 58.0 + Math.sin(elapsed * 0.14) * 1.1;
    camLat = -15.5;
    camY = 13.4;
    lookD = -18.0;
    lookLat = THREE.MathUtils.lerp(6.8, -2.2, homeZenBlend);
    lookY = 2.25;
  } else if (homeCamMode === 'sumida') {
    camD = 3952.0 + Math.sin(elapsed * 0.15) * 1.0;
    camLat = -10.5;
    camY = 4.55;
    lookD = 4048.0;
    lookLat = THREE.MathUtils.lerp(-14.5, -2.5, homeZenBlend);
    lookY = 4.35;
  } else if (homeCamMode === 'quadruple') {
    // 綾瀬駅 (JL19) 付近：常磐快速×緩行線 線路別複々線＆エメラルド帯E233系並走ショーケース！
    camD = 7565.0 + Math.sin(elapsed * 0.16) * 1.2;
    camLat = 6.2;
    camY = 4.25;
    lookD = 7695.0;
    lookLat = THREE.MathUtils.lerp(-18.5, -5.2, homeZenBlend);
    lookY = 2.65;
  } else if (homeCamMode === 'kanamachi') {
    // 金町東側：常磐緩行線コンクリート跨線橋が +7.45m で快速線を左→右へ跨ぐ名物オーバークロス！
    camD = 12305.0 + Math.sin(elapsed * 0.14) * 1.1;
    camLat = -4.2;
    camY = 3.85;
    lookD = 12525.0;
    lookLat = THREE.MathUtils.lerp(-9.5, 3.2, homeZenBlend);
    lookY = 5.65;
  } else {
    camD = selectedStartDistance + 14.5 + Math.sin(elapsed * 0.18) * 0.65;
    camLat = -5.4;
    camY = 2.25;
    lookD = selectedStartDistance - 3.5;
    lookLat = THREE.MathUtils.lerp(4.2, 0.8, homeZenBlend);
    lookY = 2.05;
  }

  const fCam = route.getFrameAt(camD);
  const fLook = route.getFrameAt(lookD);
  _homeRightA.crossVectors(fCam.tangent, _specWorldUp).normalize();
  _homeRightB.crossVectors(fLook.tangent, _specWorldUp).normalize();

  _homeCamPos
    .copy(fCam.position)
    .addScaledVector(_homeRightA, camLat)
    .addScaledVector(_specWorldUp, camY);
  _homeLookTarget
    .copy(fLook.position)
    .addScaledVector(_homeRightB, lookLat)
    .addScaledVector(_specWorldUp, lookY);

  camera.position.copy(_homeCamPos);
  camera.up.set(0, 1, 0);
  camera.lookAt(_homeLookTarget);
  if (Math.abs(homeLookYaw) > 1e-5 || Math.abs(homeLookPitch) > 1e-5) {
    camera.rotateOnWorldAxis(_specWorldUp, homeLookYaw);
    camera.rotateX(homeLookPitch);
  }
}

function updateSpectatorCamera(dt) {
  camera.rotation.order = 'YXZ';
  camera.rotation.set(specPitch, specYaw, 0);

  const forwardInput =
    (heldKeys.has('KeyW') || heldKeys.has('ArrowUp') ? 1 : 0) -
    (heldKeys.has('KeyS') || heldKeys.has('ArrowDown') ? 1 : 0);
  const strafeInput =
    (heldKeys.has('KeyD') || heldKeys.has('ArrowRight') ? 1 : 0) -
    (heldKeys.has('KeyA') || heldKeys.has('ArrowLeft') ? 1 : 0);
  const verticalInput =
    (heldKeys.has('KeyE') || heldKeys.has('Space') ? 1 : 0) -
    (heldKeys.has('KeyQ') || heldKeys.has('KeyC') ? 1 : 0);

  if (forwardInput !== 0 || strafeInput !== 0 || verticalInput !== 0) {
    camera.getWorldDirection(_specFwd).normalize();
    _specRight.crossVectors(_specFwd, _specWorldUp).normalize();
    _specMove.set(0, 0, 0);
    _specMove.addScaledVector(_specFwd, forwardInput);
    _specMove.addScaledVector(_specRight, strafeInput);
    _specMove.addScaledVector(_specWorldUp, verticalInput);
    if (_specMove.lengthSq() > 1e-6) {
      _specMove.normalize();
      let speed = specSpeed;
      if (heldKeys.has('ShiftLeft') || heldKeys.has('ShiftRight')) speed *= 3.5;
      if (heldKeys.has('AltLeft') || heldKeys.has('AltRight')) speed *= 0.22;
      camera.position.addScaledVector(_specMove, speed * dt);
      if (camera.position.y < 0.35) camera.position.y = 0.35;
    }
  }
}

function stepFrame({ skipRender = false, fixedDt = null } = {}) {
  const rawDt = fixedDt !== null ? fixedDt : Math.min(clock.getDelta(), 0.1);
  const elapsed = clock.elapsedTime + (fixedDt !== null ? fixedDt : 0);

  // 0. 『電車でGO!』専用コントローラー（JC-PS101USV / USBマスコン）毎フレーム入力監視
  pollControllerInput(performance.now());

  // ザ・ワールド発動中：全物理・対向車・並走車・音声を完全停止し、自由スペクテイターカメラのみ駆動！
  if (isTheWorldActive) {
    updateSpectatorCamera(rawDt);
    broadcastCockpitTelemetry(null);
    atmosphere.update(camera.position, frozenElapsed);
    if (!skipRender) atmosphere.render();
    return;
  }

  // メニューアプリ表示中：タイトル画面では3Dデモカメラを描画し、不透明コンソールページでは不要な3D負荷をゼロ化！
  if (!isDrivingStarted) {
    if (currentHomePage !== 'title' && !needsHomeSceneWarmFrame) {
      broadcastCockpitTelemetry(null);
      return;
    }
    needsHomeSceneWarmFrame = false;

    const homeD = selectedStartDistance;
    const sceneryFocusD =
      homeCamMode === 'sumida'
        ? 4000
        : homeCamMode === 'quadruple'
          ? 7650
          : homeCamMode === 'kanamachi'
            ? 12420
            : homeCamMode === 'greencar'
              ? homeD - 68
              : homeD;
    const homeFrame = route.getFrameAt(homeD);
    const homeZone = route.getTrackZoneAt(homeD);
    const nextStop = physics.getNextScheduledStop();
    const speedLimitObj = route.getSpeedLimitAt(homeD);
    trackSystem.updateSignals(sceneryFocusD, nextStop ? nextStop.stopDistance : null);
    scenery.update(rawDt, elapsed, sceneryFocusD, () => {}, 0);
    cabView.update(rawDt, elapsed, {
      distance: homeD,
      speedMps: 0,
      speedKmh: 0,
      accelerationMps2: 0,
      bcPressure: 195,
      mrPressure: 840,
      motorEffort: 0,
      atsPatternSpeedKmh: physics.atsPatternSpeedKmh,
      atsPatternApproach: false,
      atsBrakeActive: false,
      ebWarningActive: false,
      ebBrakeActive: false,
      snowBrake: physics.snowBrake,
      isRaining: physics.isRaining,
      frame: homeFrame,
      zone: homeZone,
      notch: NOTCH_STEPS[5],
      notchIndex: 5,
      doorsOpen: false,
      serviceType: physics.serviceType,
      speedLimit: speedLimitObj.limit,
      nextStopName: nextStop ? nextStop.nameKanji : '松戸',
      remainingMeters: nextStop ? nextStop.stopDistance - homeD : 0,
    });
    updateHomeShowcaseCamera(elapsed, rawDt);
    scene.updateMatrixWorld(true);
    camera.getWorldPosition(_homeAtmoPos);
    broadcastCockpitTelemetry(null);
    atmosphere.update(_homeAtmoPos, elapsed);
    if (!skipRender) atmosphere.render();
    return;
  }

  const dt = rawDt;

  // 1. 車両縦物理・ブレーキ圧・ATS-Pパターン・EB装置監視・分岐器揺れ・停止カックン判定の更新
  const physState = physics.update(dt, {
    onRailJoint: (jointEvt) => {
      cabView.triggerJointImpulse(jointEvt);
      sound.playRailJoint(jointEvt);
    },
    onTurnoutJolt: (strength) => {
      cabView.triggerTurnoutJolt(strength);
    },
    onStopJerk: (bcAtStop) => {
      cabView.triggerStopJerk(bcAtStop);
    },
    onAtsEvent: (evt) => {
      if (evt.type === 'brake_apply') {
        sound.setAtsChimeActive(true);
      } else if (evt.type === 'brake_release') {
        sound.setAtsChimeActive(false);
      } else if (evt.type === 'pattern_approach') {
        sound.playAtsChimePair();
      }
      announcements.onAtsEvent(evt);
    },
    onEbEvent: (evt) => {
      if (evt.type === 'warning_start') {
        sound.setEbBuzzerActive(true);
      } else if (evt.type === 'eb_apply') {
        sound.setEbBuzzerActive(true);
        syncNotchHud();
      } else if (evt.type === 'reset') {
        sound.setEbBuzzerActive(false);
      }
      announcements.onEbEvent(evt);
    },
  });
  sound.setAtsChimeActive(Boolean(physState.atsBrakeActive));
  sound.setEbBuzzerActive(Boolean(physState.ebWarningActive || physState.ebBrakeActive));

  if (physState.speedKmh > 3.5) {
    wasMovingSinceStop = true;
  } else if (wasMovingSinceStop && physState.speedKmh === 0) {
    wasMovingSinceStop = false;
    const atStation = physics.getCurrentStationAtPlatform();
    if (atStation) {
      const diff = physState.distance - atStation.stopDistance;
      const signStr = diff >= 0 ? `+${diff.toFixed(2)}` : diff.toFixed(2);
      if (atStation.id === 'matsudo') {
        showToast(
          `終着 松戸駅 到着 ｜ [15] 停止目標との差 ${signStr} m — 15.7 km ご乗務お疲れさまでした`,
          7500
        );
      } else {
        showToast(
          `${atStation.nameKanji}駅 停車 ｜ [15] 停止目標との差 ${signStr} m （Dキーで扉開閉）`,
          5200
        );
      }
    }
  }

  // 2. 次停車駅・制限速度・閉塞信号機・車内自動放送の更新
  const nextStop = physics.getNextScheduledStop();
  const remainingMeters = nextStop ? nextStop.stopDistance - physState.distance : 0;
  const speedLimitObj = route.getSpeedLimitAt(physState.distance);

  trackSystem.updateSignals(physState.distance, nextStop ? nextStop.stopDistance : null);
  announcements.update({
    distance: physState.distance,
    speedKmh: physState.speedKmh,
    serviceType: physics.serviceType,
    doorsOpen: physics.doorsOpen,
    isDrivingStarted,
  });

  // 3. 沿線風景（隅田川さざ波・航空障害灯・幹線道路交通・上り対向列車通過状態）更新
  scenery.update(
    dt,
    elapsed,
    physState.distance,
    () => {
      sound.playPassingTrainWhoosh();
    },
    physState.speedMps
  );

  // 4. 3D運転台・360°見回し・6自由度サスペンション・駅照明連動・ワイパー・EBボタン・3D計器盤更新
  const yawKey = (heldKeys.has('ArrowLeft') ? 1 : 0) - (heldKeys.has('ArrowRight') ? 1 : 0);
  const pitchKey =
    heldKeys.has('ShiftLeft') || heldKeys.has('ShiftRight')
      ? (heldKeys.has('ArrowUp') ? 1 : 0) - (heldKeys.has('ArrowDown') ? 1 : 0)
      : 0;
  if (yawKey !== 0 || pitchKey !== 0) {
    cabView.addLookOffset(yawKey * 1.85 * dt, pitchKey * 1.35 * dt);
  }

  cabView.update(dt, elapsed, {
    ...physState,
    notch: physics.currentNotch,
    notchIndex: physics.notchIndex,
    doorsOpen: physics.doorsOpen,
    serviceType: physics.serviceType,
    speedLimit: speedLimitObj.limit,
    nextStopName: nextStop ? nextStop.nameKanji : '松戸',
    remainingMeters,
    onWiperReversal: (dir) => {
      sound.playWiperBlade(dir);
    },
  });

  // 5. Web Audio 連続走行音更新（VVVF・転動・ロングレール・鉄橋・フランジ・雨音・制輪子・CP・対向列車通過中轟音）
  sound.update({
    speedKmh: physState.speedKmh,
    motorEffort: physState.motorEffort,
    zoneType: physState.zone.type,
    curvature: physState.frame.curvature,
    bcPressure: physState.bcPressure,
    mrPressure: physState.mrPressure,
    passingTrain: scenery.passingTrainState,
  });

  // 6. HUD 表示 ＆ 別窓計器パネル（SideCar）テレメトリ同期
  if (isHudVisible && isDrivingStarted) {
    hudZoneLabel.textContent = physState.zone.label;
    hudSpeed.textContent = physState.speedKmh.toFixed(1);
    hudSpeed.classList.toggle('over-limit', physState.speedKmh > speedLimitObj.limit + 1.0);
    hudLimit.textContent = String(speedLimitObj.limit);
    hudBc.textContent = String(Math.round(physState.bcPressure));
    hudGrade.textContent = physState.frame.gradient.toFixed(1);

    if (nextStop) {
      hudNextStation.textContent = nextStop.nameKanji;
      if (Math.abs(remainingMeters) < 1000) {
        const prefix = remainingMeters >= 0 ? '' : '過走 ';
        hudNextDist.textContent = `${prefix}${Math.abs(Math.round(remainingMeters)).toLocaleString()} m`;
      } else {
        hudNextDist.textContent = `${(remainingMeters / 1000).toFixed(2)} km`;
      }

      if (Math.abs(remainingMeters) <= 50) {
        stopBarWrap.style.opacity = '1';
        const pct = THREE.MathUtils.clamp(50 - remainingMeters, 0, 100);
        stopBarMarker.style.left = `${pct}%`;
      } else {
        stopBarWrap.style.opacity = '0.28';
        stopBarMarker.style.left = '0%';
      }
    }
  }
  broadcastCockpitTelemetry(physState);

  // 7. 太陽シャドウ追従 & ポストプロセス描画
  atmosphere.update(cabView.trainRoot.position, elapsed);
  if (!skipRender) {
    atmosphere.render();
  }
}

function animate() {
  requestAnimationFrame(animate);
  if (!isRenderPaused) {
    stepFrame();
  }
}

window.__sim = {
  setPaused(p) {
    isRenderPaused = p;
    if (!p) clock.getDelta();
  },
  jumpTo(d, speedKmh = 0) {
    physics.distance = d;
    physics.speedMps = speedKmh / 3.6;
    physics.speedKmh = speedKmh;
    announcements.reset(d);
    cabView._panelTimer = 1.0;
    stepFrame({ skipRender: isRenderPaused, fixedDt: 0.016 });
    broadcastCockpitTelemetry(null, true);
  },
  stepDt(fixedDt = 0.05, steps = 1) {
    for (let i = 0; i < steps; i++) {
      stepFrame({ skipRender: true, fixedDt });
    }
  },
  setPreset(id) {
    atmosphere.applyPreset(id);
    if (!isRenderPaused) stepFrame();
  },
  setWeather(mode) {
    applyWeatherMode(mode, { silentToast: true });
    cabView._panelTimer = 1.0;
    if (!isRenderPaused) stepFrame();
  },
  toggleWiper() {
    const res = cabView.toggleWiper();
    syncWeatherAndLightButtons();
    if (!isRenderPaused) stepFrame();
    return res;
  },
  setHeadlightMode(mode) {
    cabView.setHeadlightMode(mode);
    syncWeatherAndLightButtons();
    if (!isRenderPaused) stepFrame();
  },
  triggerEbTest(sec = 60.1) {
    physics.ebTimer = sec;
    stepFrame({ skipRender: true, fixedDt: 0.05 });
    return this.getState();
  },
  resetEb() {
    handleEbReset();
    return this.getState();
  },
  getState() {
    return {
      distance: physics.distance,
      speedKmh: physics.speedKmh,
      notch: physics.currentNotch.id,
      notchIndex: physics.notchIndex,
      bcPressure: physics.bcPressure,
      mrPressure: physics.mrPressure,
      atsPatternSpeedKmh: physics.atsPatternSpeedKmh,
      atsPatternApproach: physics.atsPatternApproach,
      atsBrakeActive: physics.atsBrakeActive,
      ebTimer: physics.ebTimer,
      ebWarningActive: physics.ebWarningActive,
      ebBrakeActive: physics.ebBrakeActive,
      passingTrain: scenery.passingTrainState,
      snowBrake: physics.snowBrake,
      weatherMode: atmosphere.weatherMode,
      wiperActive: cabView.wiperActive,
      headlightMode: cabView.headlightMode,
      lookYaw: cabView.lookYawOffset,
      lookPitch: cabView.lookPitchOffset,
      playerCarCount: cabView.playerCars ? cabView.playerCars.length : 0,
      stationLightLevel: cabView.stationLightLevel,
      roadVehicleCount: scenery.roadVehicles.length,
      renderCalls: renderer.info.render.calls,
      renderTriangles: renderer.info.render.triangles,
      panelConnected: isPanelConnected,
    };
  },
  capture() {
    cabView._panelTimer = 1.0;
    stepFrame({ skipRender: false, fixedDt: 0.016 });
    return canvas.toDataURL('image/png');
  },
  placeOncoming(idx, headD) {
    if (scenery.oncomingTrains[idx]) {
      scenery.oncomingTrains[idx].headD = headD;
    }
    if (!isRenderPaused) stepFrame();
  },
  placeParallel(idx, d) {
    if (scenery.parallelTrains[idx]) {
      scenery.parallelTrains[idx].d = d;
    }
    if (!isRenderPaused) stepFrame();
  },
  setLook(yaw, pitch) {
    cabView.lookYawOffset = yaw;
    cabView.lookPitchOffset = pitch;
    if (!isRenderPaused) stepFrame();
  },
  setNotch(idx) {
    physics.notchIndex = idx;
    const relNotch = idx - 9;
    cabView.masconVisualAngle =
      relNotch >= 0 ? -0.04 + (relNotch / 5) * 0.44 : -0.04 + (relNotch / 9) * 0.56;
    cabView._panelTimer = 1.0;
    if (!isRenderPaused) stepFrame();
    broadcastCockpitTelemetry(null, true);
  },
  setViewMode(mode) {
    cabView.viewMode = mode;
    cabView._applyViewMode();
    if (!isRenderPaused) stepFrame();
  },
  startSession() {
    startDrivingSession();
    if (!isRenderPaused) stepFrame();
  },
  setTheWorld(active) {
    setTheWorld(active, { silentToast: true });
    if (!isRenderPaused) stepFrame();
  },
  broadcastTelemetry() {
    broadcastCockpitTelemetry(null, true);
  },
  testAllSounds() {
    sound.init();
    sound.setRainIntensity(1.0);
    sound.update({
      speedKmh: 8,
      motorEffort: -0.5,
      zoneType: 'viaduct_ballast',
      curvature: 0.0025,
      bcPressure: 210,
      mrPressure: 790,
      passingTrain: { intensity: 0.9, relSpeedKmh: 135, carPulse: 0.8 },
    });
    sound.update({ speedKmh: 36, motorEffort: 0.9, zoneType: 'truss_bridge', curvature: 0 });
    sound.update({ speedKmh: 52, motorEffort: -0.65, zoneType: 'viaduct_ballast', curvature: 0 });
    sound.setRainIntensity(0.0);
    sound.playRailJoint({ axle: 1, zoneType: 'viaduct_ballast', jointKind: 'cwr_weld', speedKmh: 75 });
    sound.playRailJoint({ axle: 1, zoneType: 'viaduct_ballast', jointKind: 'expansion_ej', speedKmh: 75 });
    sound.playRailJoint({ axle: 1, zoneType: 'turnout', jointKind: 'turnout_frog', speedKmh: 45 });
    sound.playRailJoint({ axle: 1, zoneType: 'sharp_curve', jointKind: 'standard_25m', speedKmh: 58 });
    sound.playHorn('air');
    sound.playDoorChime(true);
    sound.playDoorChime(false);
    sound.playConductorBuzzer();
    sound.playWiperBlade(1);
    sound.playAtsChimePair();
    sound.setAtsChimeActive(true);
    sound.setAtsChimeActive(false);
    sound.setEbBuzzerActive(true);
    sound.setEbBuzzerActive(false);
    sound.playEbResetSwitch();
    sound.playDepartureMelody('nippori');
    sound.playDepartureMelody('mikawashima');
    sound.playDepartureMelody('minamisenju');
    sound.playDepartureMelody('kitasenju');
    sound.stopDepartureMelody();
    sound.playTimeStopEffect(true);
    sound.playTimeStopEffect(false);
    return {
      initialized: sound.isInitialized,
      state: sound.ctx ? sound.ctx.state : 'none',
      loadedSamples: sound.getLoadedSampleKeys(),
      titles: ['nippori', 'mikawashima', 'minamisenju', 'kitasenju'].map((id) =>
        sound.getMelodyTitle(id)
      ),
    };
  },
  setSpectatorAtTrack(d, latOffset, height, lookD, lookLat = 0, lookHeight = 1.5) {
    if (!isTheWorldActive) setTheWorld(true, { silentToast: true });
    const f1 = route.getFrameAt(d);
    const r1 = new THREE.Vector3().crossVectors(f1.tangent, _specWorldUp).normalize();
    const camPos = f1.position.clone().addScaledVector(r1, latOffset);
    camPos.y += height;

    const f2 = route.getFrameAt(lookD);
    const r2 = new THREE.Vector3().crossVectors(f2.tangent, _specWorldUp).normalize();
    const target = f2.position.clone().addScaledVector(r2, lookLat);
    target.y += lookHeight;

    camera.position.copy(camPos);
    const dir = target.sub(camPos).normalize();
    specYaw = Math.atan2(-dir.x, -dir.z);
    specPitch = Math.asin(THREE.MathUtils.clamp(dir.y, -0.99, 0.99));
    camera.rotation.order = 'YXZ';
    camera.rotation.set(specPitch, specYaw, 0);
    if (!isRenderPaused) stepFrame();
  },
  getOncomingYaws(idx) {
    const tr = scenery.oncomingTrains[idx];
    if (!tr) return [];
    const e = new THREE.Euler(0, 0, 0, 'YXZ');
    return tr.carMeshes.map((m) => {
      e.setFromQuaternion(m.quaternion, 'YXZ');
      return Number(THREE.MathUtils.radToDeg(e.y).toFixed(2));
    });
  },
  setMockGamepad(mockState) {
    dengo.setMockGamepad(mockState);
  },
  stepController(nowMs) {
    const diag = dengo.update(nowMs);
    syncControllerBadges(diag);
    syncHomeTestBench(diag);
    if (isControllerModalOpen()) {
      syncControllerModalMonitor(diag);
    }
    return diag;
  },
  getControllerDiagnostics() {
    return dengo.getDiagnostics();
  },
  resetMasconZone() {
    handleResetMasconZone();
    return dengo.getDiagnostics();
  },
  returnToHome() {
    returnToHomeScreen();
    if (!isRenderPaused) stepFrame();
  },
  isDriving() {
    return isDrivingStarted;
  },
  getDoorsOpen() {
    return physics.doorsOpen;
  },
  setControllerProfile(profileId) {
    dengo.setProfile(profileId);
    if (ctrlProfileSelect) ctrlProfileSelect.value = dengo.profile;
    return dengo.getDiagnostics();
  },
  setControllerBrakeCurve(modeId) {
    dengo.setBrakeCurveMode(modeId);
    if (ctrlBrakeCurveSelect) ctrlBrakeCurveSelect.value = dengo.brakeCurveMode;
    return dengo.getDiagnostics();
  },
  openControllerModal() {
    openControllerModal();
  },
  closeControllerModal() {
    closeControllerModal();
  },
  startHandleCalibration() {
    const st = dengo.startHandleCalibration();
    renderCalibrationWizardUi();
    return st;
  },
  captureCalibrationStep() {
    handleCaptureNotchCalibrationStep();
    return dengo.getCalibrationStatus();
  },
  startButtonCalibration() {
    const st = dengo.startButtonCalibration();
    renderCalibrationWizardUi();
    return st;
  },
  resetCalibration() {
    dengo.resetCalibration();
    renderCalibrationWizardUi();
    return dengo.getDiagnostics();
  },
  getCameraDebug() {
    return {
      cameraInEyeHolder: camera.parent === cabView.eyeHolder,
      cameraInScene: camera.parent === scene,
      isSpectator: cabView.isSpectator,
      car1ExteriorVisible: Boolean(cabView.playerCars?.[0]?.visible),
      cabInteriorVisible: Boolean(cabView.cabInterior?.visible),
      homeCamMode,
      currentHomePage,
      urlHash: window.location.hash,
    };
  },
  setHomePage(p) {
    setHomePage(p);
    return currentHomePage;
  },
};

animate();
