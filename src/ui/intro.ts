/** Aviso de autoría y video de presentación: se ven una vez al abrir el juego y se saltan con cualquier botón. */
import introUrl from '../assets/intro.mp4?inline';
import { settings } from '../core/state';
import { t } from '../i18n';

/** Lo que tarda en irse la imagen y el sonido, igual que la transición de `#intro`. */
const FADE_MS = 400;
const VOLUME_STEP_MS = 40;
/** Lo que dura el aviso de proyecto independiente: aparece, se lee y se va. Igual que `intro-notice` en el CSS. */
const NOTICE_MS = 5000;
/** Teclas que se usan sin querer saltar: las del sistema, las del volumen y F1 a F12. */
const IGNORED = /^(Control|Shift|Alt|AltGraph|Meta|OS|CapsLock|NumLock|ScrollLock|PrintScreen|Audio.*|Media.*|F\d+)$/;

/** Safari no reproduce videos escritos como texto: se le pasa como archivo en memoria. */
function blobUrl(): string {
  const text = atob(introUrl.slice(introUrl.indexOf(',') + 1));
  return URL.createObjectURL(new Blob([Uint8Array.from(text, (char) => char.charCodeAt(0))], { type: 'video/mp4' }));
}

function padPressed(): boolean {
  return Boolean(navigator.getGamepads?.().some((pad) => pad?.buttons.some((button) => button.pressed)));
}

/**
 * Termina cuando acaba el video o cuando alguien lo salta.
 * Nunca espera a nadie. Si el navegador no deja sonar nada hasta el primer gesto, el video empieza mudo:
 * el primer botón le da sonido y el siguiente lo salta.
 */
export function playIntro(): Promise<void> {
  return new Promise((resolve) => {
    const root = document.createElement('div');
    root.id = 'intro';
    const video = document.createElement('video');
    video.playsInline = true;
    video.volume = settings.music;
    const url = blobUrl();
    video.src = url;
    const hint = document.createElement('p');
    hint.className = 'hint';
    const notice = document.createElement('p');
    notice.className = 'notice';
    notice.textContent = t('intro.notice');
    root.className = 'notice';
    root.append(video, hint, notice);
    document.body.append(root);

    let phase: 'notice' | 'opening' | 'muted' | 'playing' | 'done' = 'notice';
    let padHeld = padPressed();

    const playing = (): void => {
      if (phase === 'done') return;
      phase = 'playing';
      root.className = 'playing';
      hint.textContent = t('intro.skip');
    };

    const finish = (): void => {
      if (phase === 'done') return;
      phase = 'done';
      clearTimeout(noticeTimer);
      removeEventListener('keydown', onKey, { capture: true });
      root.removeEventListener('pointerdown', press);
      root.classList.add('leaving');
      const step = (video.volume * VOLUME_STEP_MS) / FADE_MS;
      const fade = setInterval(() => { video.volume = Math.max(0, video.volume - step); }, VOLUME_STEP_MS);
      setTimeout(() => {
        clearInterval(fade);
        video.pause();
        video.removeAttribute('src');
        URL.revokeObjectURL(url);
        root.remove();
      }, FADE_MS);
      resolve();
    };

    const start = (): void => {
      clearTimeout(noticeTimer);
      phase = 'opening';
      video.play().then(playing, () => {
        if (phase === 'done') return;
        video.muted = true;
        video.play().then(() => {
          if (phase === 'done') return;
          phase = 'muted';
          root.className = 'muted';
          hint.textContent = t('intro.sound');
        }, finish);
      });
    };

    const press = (): void => {
      if (phase === 'playing') return finish();
      if (phase === 'notice') return start();
      if (phase !== 'muted') return;
      // Un control no cuenta como gesto para el navegador, y darle sonido detendría el video: ahí se salta.
      if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return finish();
      video.muted = false;
      playing();
    };

    /** La tecla no llega al juego: si no, al saltar también elegiría algo en el menú. */
    const onKey = (event: KeyboardEvent): void => {
      if (IGNORED.test(event.key) || event.ctrlKey || event.metaKey || event.altKey) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      if (!event.repeat) press();
    };

    const watchPad = (): void => {
      if (phase === 'done') return;
      const held = padPressed();
      if (held && !padHeld) press();
      padHeld = held;
      requestAnimationFrame(watchPad);
    };

    addEventListener('keydown', onKey, { capture: true });
    root.addEventListener('pointerdown', press);
    video.addEventListener('ended', finish);
    video.addEventListener('error', finish);
    requestAnimationFrame(watchPad);
    const noticeTimer = setTimeout(start, NOTICE_MS);
  });
}
