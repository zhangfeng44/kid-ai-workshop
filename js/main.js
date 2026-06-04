import { ImageLoader } from './assets/ImageLoader.js';
import { GameOrchestrator } from './game/GameOrchestrator.js';
import { SpeechInput } from './voice/SpeechInput.js';
import { GameOverModal } from './ui/GameOverModal.js';
import { WorkshopController } from './app/WorkshopController.js';

const canvas = /** @type {HTMLCanvasElement} */ (document.getElementById('game-canvas'));
const promptInput = /** @type {HTMLTextAreaElement} */ (document.getElementById('prompt-input'));
const btnMic = /** @type {HTMLButtonElement} */ (document.getElementById('btn-mic'));
const micStatus = document.getElementById('mic-status');
const btnMagic = /** @type {HTMLButtonElement} */ (document.getElementById('btn-magic'));
const btnStart = document.getElementById('btn-start');
const btnBack = document.getElementById('btn-back-create');
const gameTitle = document.getElementById('game-title');
const subtitle = document.getElementById('workspace-subtitle');
const gameHint = document.getElementById('game-hint');
const creationPanel = document.getElementById('creation-panel');
const workspaceMain = document.getElementById('workspace-main');
const gameSection = document.getElementById('game-section');
const loadingOverlay = document.getElementById('loading-overlay');
const apiKeyInput = /** @type {HTMLInputElement} */ (document.getElementById('api-key-input'));
const apiStatus = document.getElementById('api-status');
const templateBadge = document.getElementById('template-badge');
const previewPlayer = document.getElementById('preview-player');
const previewScore = document.getElementById('preview-score');
const previewObstacle = document.getElementById('preview-obstacle');

const imageLoader = new ImageLoader();
const gameOverModal = new GameOverModal();

let lastIntent = null;
let lastSkin = null;

const orchestrator = new GameOrchestrator(canvas, imageLoader, {
  onGameOver: ({ score }) => {
    const themeLine = lastIntent?.gameTitle
      ? `「${lastIntent.gameTitle}」`
      : workshop.getCreativePrompt()
        ? `「${workshop.getCreativePrompt().slice(0, 28)}」`
        : '「我的 AI 游戏」';

    gameOverModal.show({ score, themeLine, title: lastIntent?.gameTitle ?? '' }, () => {
      orchestrator.restart();
    });
  },
});

const workshop = new WorkshopController({
  promptInput,
  btnMagic,
  btnStart,
  btnBack,
  creationPanel,
  workspaceMain,
  gameSection,
  gameTitle,
  subtitle,
  gameHint,
  loadingOverlay,
  apiKeyInput,
  apiStatus,
  templateBadge,
  previewPlayer,
  previewScore,
  previewObstacle,
  micStatus,
});

workshop.bindGame(orchestrator, imageLoader, {
  onIntentReady: (intent, skin) => {
    lastIntent = intent;
    lastSkin = skin;
  },
});

new SpeechInput({
  inputEl: promptInput,
  btnEl: btnMic,
  statusEl: micStatus,
  onResult: (text) => {
    promptInput.value = text;
    workshop.launchFromSpeech(text);
  },
  onError: (msg) => {
    if (micStatus) micStatus.textContent = msg;
  },
});
