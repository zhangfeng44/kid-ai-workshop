/**
 * 游戏结束弹窗与裂变海报
 */
export class GameOverModal {
  constructor() {
    this.modal = document.getElementById('game-over-modal');
    this.scoreText = document.getElementById('modal-score-text');
    this.posterTheme = document.getElementById('poster-theme');
    this.btnPlayAgain = document.getElementById('btn-play-again');
    this.btnClose = document.getElementById('btn-close-modal');

    this.btnClose?.addEventListener('click', () => this.hide());
    this.modal?.addEventListener('click', (e) => {
      if (e.target === this.modal) this.hide();
    });
  }

  /**
   * @param {{ score: number, themeLine: string, title: string }} data
   * @param {() => void} onPlayAgain
   */
  show(data, onPlayAgain) {
    if (!this.modal) return;

    if (this.scoreText) {
      this.scoreText.textContent = `你得了 ${data.score} 分！继续创作更酷的游戏吧～`;
    }
    if (this.posterTheme) {
      this.posterTheme.textContent = data.themeLine;
    }

    this.modal.classList.remove('hidden');
    this.modal.classList.add('flex');

    const againHandler = () => {
      this.hide();
      onPlayAgain();
      this.btnPlayAgain?.removeEventListener('click', againHandler);
    };
    this.btnPlayAgain?.addEventListener('click', againHandler);
  }

  hide() {
    this.modal?.classList.add('hidden');
    this.modal?.classList.remove('flex');
  }
}
