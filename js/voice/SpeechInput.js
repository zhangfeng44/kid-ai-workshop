/**
 * Web Speech API 语音输入
 */
export class SpeechInput {
  /**
   * @param {{ inputEl: HTMLTextAreaElement, btnEl: HTMLButtonElement, statusEl: HTMLElement, onResult?: (text: string) => void, onError?: (msg: string) => void }} options
   */
  constructor(options) {
    this.inputEl = options.inputEl;
    this.btnEl = options.btnEl;
    this.statusEl = options.statusEl;
    this.onResult = options.onResult ?? (() => {});
    this.onError = options.onError ?? (() => {});
    this.recognition = null;
    this.listening = false;
    this.supported = this._initRecognition();
    this.btnEl.addEventListener('click', () => this.toggle());
  }

  _initRecognition() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      this._setStatus('当前浏览器不支持语音，请手动输入');
      this.btnEl.disabled = true;
      return false;
    }

    this.recognition = new SR();
    this.recognition.lang = 'zh-CN';
    this.recognition.continuous = false;
    this.recognition.interimResults = true;

    this.recognition.onstart = () => {
      this.listening = true;
      this.btnEl.classList.add('listening');
      this._setStatus('正在听你说…');
    };

    this.recognition.onend = () => {
      this.listening = false;
      this.btnEl.classList.remove('listening');
      this._setStatus('点击麦克风说话');
    };

    this.recognition.onresult = (event) => {
      let transcript = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript;
      }
      this.inputEl.value = transcript;
      if (event.results[event.results.length - 1].isFinal) {
        this.onResult(transcript);
        this._setStatus('识别完成 ✓');
      }
    };

    this.recognition.onerror = (event) => {
      const messages = {
        'not-allowed': '请允许麦克风权限',
        'no-speech': '没听到声音，再试一次吧',
        aborted: '录音已取消',
      };
      this.onError(messages[event.error] || `语音识别出错: ${event.error}`);
      this._setStatus('点击麦克风重试');
    };

    return true;
  }

  toggle() {
    if (!this.supported) return;
    if (this.listening) {
      this.recognition.stop();
      return;
    }
    try {
      this.recognition.start();
    } catch {
      this.onError('麦克风正在准备，请稍后再点');
    }
  }

  /** @param {string} text */
  _setStatus(text) {
    if (this.statusEl) this.statusEl.textContent = text;
  }
}
