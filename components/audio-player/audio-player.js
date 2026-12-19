/**
 * <kakao-audio-player>
 * ============================================================================
 * A compact audio player: play/pause, elapsed time, seek bar and total time in
 * one row that shrinks with its container (it never needs more width than it
 * gets, unlike the native <audio controls>). On a tiny width it folds into a
 * small widget: the play button with a progress ring and the time. With room
 * to spare the bar shows chapters, markers and a heatmap. Players can start
 * one another (a playlist); starting one pauses the others on the page.
 * Vanilla JS, Shadow DOM, no deps.
 *
 * ----------------------------------------------------------------------------
 * CATALOG
 * ----------------------------------------------------------------------------
 *  for        Playing audio: one clip, or several chained into a playlist;
 *             chapters, markers and a heatmap on the seek bar.
 *  not for    Video: <video>; background sound effects: the Audio API.
 *
 * ----------------------------------------------------------------------------
 * FILES
 * ----------------------------------------------------------------------------
 *  script     audio-player.js
 *  css        none
 *  requires   none
 *  enhanced   none
 *
 * ----------------------------------------------------------------------------
 * USAGE
 * ----------------------------------------------------------------------------
 *   <script src="audio-player.js"><\/script>
 *
 *   <kakao-audio-player src="clip.mp3" label="Interview, part 1"></kakao-audio-player>
 *
 *   <kakao-audio-player src="episode.mp3" label="Episode 12"
 *     chapters='[{ "start": 0, "title": "Intro" }, { "start": "4:10", "title": "Interview" }]'
 *     markers='[{ "time": 95, "label": "The quote" }]'
 *     heatmap="[0.2, 0.5, 0.9, 0.7, 0.3]"></kakao-audio-player>
 *
 *   <kakao-audio-player src="a.mp3" playlist="album"></kakao-audio-player>
 *   <kakao-audio-player src="b.mp3" playlist="album"></kakao-audio-player>
 *
 * ----------------------------------------------------------------------------
 * ATTRIBUTES
 * ----------------------------------------------------------------------------
 *  src        The audio file's URL.
 *  label      What the clip is; added to the controls' accessible names
 *             ("Play Interview, part 1"). Not shown.
 *  preload    none (default) · metadata · auto: passed to the audio element.
 *             none downloads nothing until the user presses play.
 *  loop       Start again at the end.
 *  disabled   Disables the button and the seek bar.
 *  layout     auto (default) · full · compact: auto picks by the player's
 *             own width (full row, then without the total time, then the
 *             compact widget); full never folds into the widget; compact
 *             always shows the widget.
 *  chapters   The clip's chapters: a JSON array of { start, title } (start in
 *             seconds or "m:ss"; startTime is read too), a Podcasting 2.0
 *             chapters object ({ chapters: [{ startTime, title }] }), or the
 *             URL of such a JSON or of a WebVTT chapters file. A
 *             <track kind="chapters" src="…vtt"> child works as well. The bar
 *             is split at each chapter; the current one is shown under the
 *             row when there is room and read out with the position.
 *  markers    Points to mark on the bar: a JSON array of { time, label }
 *             (time in seconds or "m:ss"), or its URL.
 *  heatmap    How much each part is played (or how loud it is), drawn as a
 *             soft area above the bar when there is room: a JSON array of
 *             numbers spread evenly over the clip (any scale, the largest is
 *             the top), an audiowaveform / peaks.js object ({ data: […],
 *             channels }), or its URL.
 *  playlist   A name: players with the same name form a playlist in page
 *             order, and when one ends the next one starts.
 *  next       The id of the player to start when this one ends (wins over
 *             the playlist order).
 *  force      Style-checker only: marks a deliberate exception (no effect in the browser).
 *
 * ----------------------------------------------------------------------------
 * PROPERTIES
 * ----------------------------------------------------------------------------
 *  paused          true while not playing (read-only).
 *  currentTime     The position in seconds (read and write).
 *  duration        The length in seconds, NaN until known (read-only).
 *  chapters        The chapters as [{ start, end, title }] (read and write;
 *                  writing takes the same forms as the attribute, as data).
 *  markers         The markers as [{ time, label }] (read and write).
 *  heatmap         The heatmap as numbers from 0 to 1 (read and write).
 *  currentChapter  { index, start, end, title } of the position, or null.
 *  nextPlayer      The player that starts when this one ends, or null.
 *  previousPlayer  The one before it in the playlist, or null.
 *
 * ----------------------------------------------------------------------------
 * METHODS
 * ----------------------------------------------------------------------------
 *  play()             Start playing (returns the play() promise).
 *  pause()            Pause.
 *  toggle()           Play when paused, pause when playing.
 *  seek(s)            Move to s seconds.
 *  nextChapter()      Move to the next chapter's start.
 *  previousChapter()  Move to the current chapter's start, or the one
 *                     before when within its first 3 seconds.
 *  playNext()         Pause and start the next player (see nextPlayer).
 *  playPrevious()     Pause and start the previous one in the playlist.
 *
 * ----------------------------------------------------------------------------
 * EVENTS (bubble, composed)
 * ----------------------------------------------------------------------------
 *  audio-play      { time }   playback started
 *  audio-pause     { time }   playback paused (also when another player starts)
 *  audio-ended     { next }   the clip reached its end (not with loop). Cancelable:
 *                  preventDefault() keeps the next player (next) from starting.
 *  audio-seek      { time, previous }   the user or seek() moved the position
 *  audio-chapter   { index, start, end, title }   the position entered another chapter
 *  audio-error     { src }   the file could not be loaded or played
 *
 * ----------------------------------------------------------------------------
 * KEYBOARD
 * ----------------------------------------------------------------------------
 *  Seek bar: arrows ±5 s (mirrored in right-to-left text), Page Up / Down the
 *  next / previous chapter (±10 % without chapters), Home / End.
 *  Compact widget (no seek bar): the same keys on the play button.
 *
 * ----------------------------------------------------------------------------
 * CSS CUSTOM PROPERTIES (defaults in the settings block; edit on construction.html)
 * ----------------------------------------------------------------------------
 *  --kakao-audio-player-font-family / -time-font-size / -time-color
 *  --kakao-audio-player-button-size / -touch-button-size / -button-bg / -button-color
 *  --kakao-audio-player-button-hover-bg / -accent / -track-bg / -track-height
 *  --kakao-audio-player-thumb-size / -touch-thumb-size / -thumb-bg / -seek-min-width
 *  --kakao-audio-player-gap / -disabled-opacity / -error-color
 *  --kakao-audio-player-ring-width / -chapter-gap / -marker-size / -marker-color
 *  --kakao-audio-player-heat-height / -heat-bg / -heat-played-bg / -rich-min-width
 *  --kakao-audio-player-caption-font-size / -preview-bg / -preview-color
 *
 * Widths (layout="auto"): the player watches its own width (no container
 * query, so tables still see a real width for the column). When the row is
 * too narrow for the button, both times and the shortest seek bar
 * (--kakao-audio-player-seek-min-width), the total time is hidden; when even
 * the button, one time and that bar don't fit, it becomes the compact widget.
 * The heatmap and the chapter caption show from --kakao-audio-player-rich-min-width.
 *
 * Server-rendered: paste audio-player.frame.html (generated by
 * node tools/export-first-frames.js) inside the element: a declarative shadow
 * root, painted before the script runs and adopted on upgrade.
 * ============================================================================
 */

/* The first frame: the initial shadow markup, the one render source for the
   browser (the template below) and the server (tools/export-first-frames.js
   writes it to audio-player.frame.html). Not in a closure, so its name is the
   component's. */
const AUDIO_PLAYER_FRAME = `
  <style>
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

    :host([hidden]) { display: none; }
    :host {
      /* @kakao-settings:start prefix=--kakao-audio-player- (written by construction.html, edit there) */
      --_font-family: var(--kakao-audio-player-font-family, var(--kakao-font-family, system-ui, -apple-system, BlinkMacSystemFont, sans-serif));
      --_time-font-size: var(--kakao-audio-player-time-font-size, 13px);
      --_time-color: var(--kakao-audio-player-time-color, var(--kakao-color-text-soft, #555));
      --_button-size: var(--kakao-audio-player-button-size, 36px);
      --_touch-button-size: var(--kakao-audio-player-touch-button-size, 44px);
      --_button-bg: var(--kakao-audio-player-button-bg, var(--kakao-color-ink, #111));
      --_button-color: var(--kakao-audio-player-button-color, var(--kakao-color-on-ink, #fff));
      --_button-hover-bg: var(--kakao-audio-player-button-hover-bg, var(--kakao-color-ink-hover, #333));
      --_accent: var(--kakao-audio-player-accent, var(--kakao-color-ink, #111));
      --_track-bg: var(--kakao-audio-player-track-bg, var(--kakao-color-subtle-strong, #e0e0e0));
      --_track-height: var(--kakao-audio-player-track-height, 4px);
      --_thumb-size: var(--kakao-audio-player-thumb-size, 14px);
      --_touch-thumb-size: var(--kakao-audio-player-touch-thumb-size, 22px);
      --_thumb-bg: var(--kakao-audio-player-thumb-bg, var(--kakao-color-ink, #111));
      --_seek-min-width: var(--kakao-audio-player-seek-min-width, 64px);
      --_gap: var(--kakao-audio-player-gap, 10px);
      --_disabled-opacity: var(--kakao-audio-player-disabled-opacity, 0.45);
      --_error-color: var(--kakao-audio-player-error-color, var(--kakao-color-danger, #c62828));
      --_ring-width: var(--kakao-audio-player-ring-width, var(--kakao-ring-width, 3px));
      --_chapter-gap: var(--kakao-audio-player-chapter-gap, 3px);
      --_marker-size: var(--kakao-audio-player-marker-size, 6px);
      --_marker-color: var(--kakao-audio-player-marker-color, var(--kakao-color-primary, #4f46e5));
      --_heat-height: var(--kakao-audio-player-heat-height, 14px);
      --_heat-bg: var(--kakao-audio-player-heat-bg, var(--kakao-color-subtle-strong, #e0e0e0));
      --_heat-played-bg: var(--kakao-audio-player-heat-played-bg, color-mix(in srgb, var(--_accent) 30%, transparent));
      --_rich-min-width: var(--kakao-audio-player-rich-min-width, 320px);
      --_caption-font-size: var(--kakao-audio-player-caption-font-size, 12px);
      --_preview-bg: var(--kakao-audio-player-preview-bg, var(--kakao-color-ink, #111));
      --_preview-color: var(--kakao-audio-player-preview-color, var(--kakao-color-on-ink, #fff));
      /* @kakao-settings:end */
      display: block;
      min-width: 0;
      max-width: 100%;
      font-family: var(--_font-family);
      color: var(--_time-color);
    }

    :host([disabled]) { opacity: var(--_disabled-opacity); }

    .root {
      display: flex;
      align-items: center;
      gap: var(--_gap);
      min-width: 0;
    }

    /* ── Play / pause, inside the knob that draws the compact widget's ring ── */
    .knob {
      position: relative;
      flex: 0 0 auto;
      display: inline-flex;
      border-radius: var(--kakao-radius-pill, 999px);
    }
    /* The ring: a stroked circle, so the played arc ends in a round cap. Its
       radius is set from the knob's size; pathLength 100 makes the played
       fraction the dash, which the script sets (not calc() in an SVG stroke
       property, which not every engine draws). */
    .ring {
      display: none;
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      overflow: visible;
      transform: rotate(-90deg);
      pointer-events: none;
    }
    .ring circle { fill: none; stroke-width: var(--_ring-width); }
    .ring .ring-track { stroke: var(--_track-bg); }
    .ring .ring-arc {
      stroke: var(--_accent);
      stroke-linecap: round;
      stroke-dasharray: 0 200;
    }
    /* A round cap draws a dot even at length 0: no arc before anything played. */
    .ring:not(.on) .ring-arc { visibility: hidden; }
    :host(:dir(rtl)) .ring { transform: rotate(-90deg) scaleY(-1); }
    .play {
      position: relative;
      flex: 0 0 auto;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: var(--_button-size);
      height: var(--_button-size);
      border: 0;
      border-radius: var(--kakao-radius-pill, 999px);
      background: var(--_button-bg);
      color: var(--_button-color);
      cursor: pointer;
      -webkit-tap-highlight-color: transparent;
      touch-action: manipulation;
    }
    .play:hover { background: var(--_button-hover-bg); }
    .play:focus-visible {
      outline: 2px solid var(--kakao-color-focus, #2563eb);
      outline-offset: 2px;
    }
    .play:disabled { cursor: default; background: var(--_button-bg); }
    .play svg { width: 45%; height: 45%; fill: currentColor; }
    /* Play and pause are one glyph of two halves: the triangle's halves turn
       into the two bars (a d transition where the browser has one; elsewhere
       the pause glyph swaps in). */
    .i-toggle path, .i-pause rect { stroke: currentColor; stroke-width: 1.6; stroke-linejoin: round; }
    .play .i-pause, .play .i-error { display: none; }
    :host([data-state="playing"]) .play .i-toggle { display: none; }
    :host([data-state="playing"]) .play .i-pause { display: block; }
    @supports (d: path("M0 0")) {
      .i-toggle path { transition: d 200ms cubic-bezier(0.25, 1, 0.5, 1); }
      :host([data-state="playing"]) .play .i-toggle { display: block; }
      :host([data-state="playing"]) .play .i-pause { display: none; }
      :host([data-state="playing"]) .i-toggle .a { d: path("M5.5 4.5L9.5 4.5L9.5 19.5L5.5 19.5Z"); }
      :host([data-state="playing"]) .i-toggle .b { d: path("M14.5 4.5L18.5 4.5L18.5 19.5L14.5 19.5Z"); }
    }
    @media (prefers-reduced-motion: reduce) {
      .i-toggle path { transition: none; }
    }
    :host([data-state="error"]) .play .i-toggle { display: none; }
    :host([data-state="error"]) .play .i-error { display: block; }
    :host([data-state="error"]) .play { background: transparent; color: var(--_error-color); box-shadow: inset 0 0 0 2px currentColor; }

    /* ── Times ── */
    .time {
      flex: 0 0 auto;
      font-size: var(--_time-font-size);
      font-variant-numeric: tabular-nums;
      line-height: 1;
      white-space: nowrap;
      color: var(--_time-color);
    }
    :host([data-layout="narrow"]) .total,
    :host([data-layout="compact"]) .total { display: none; }

    /* ── Compact widget: the button in a progress ring, then the time ── */
    :host([data-layout="compact"]) .seek { display: none; }
    :host([data-layout="compact"]) .knob { padding: calc(var(--_ring-width) + 2px); }
    :host([data-layout="compact"]) .ring { display: block; }
    :host([data-layout="compact"]) .root { display: inline-flex; max-width: 100%; }
    :host([data-bare]) .elapsed { display: none; }
    :host([data-layout="compact"]) .play:focus-visible { outline-offset: calc(var(--_ring-width) + 4px); }

    /* ── Seek bar: a native range over a drawn track ── */
    .seek {
      position: relative;
      flex: 1 1 auto;
      min-width: var(--_seek-min-width);
      height: max(var(--_thumb-size), 24px);
      display: flex;
      align-items: center;
    }
    .track {
      position: absolute;
      left: 0;
      right: 0;
      height: var(--_track-height);
      border-radius: var(--kakao-radius-pill, 999px);
      background: var(--_track-bg);
      overflow: hidden;
      pointer-events: none;
      /* chapters: gaps cut by a mask the script writes (--_chapters) */
      -webkit-mask: var(--_chapters, none);
      mask: var(--_chapters, none);
    }
    .fill {
      height: 100%;
      width: calc(var(--_pos, 0) * 100%);
      background: var(--_accent);
    }

    /* Markers: dots on the track. */
    .marks { position: absolute; inset: 0; pointer-events: none; }
    .mark {
      position: absolute;
      top: 50%;
      width: var(--_marker-size);
      height: var(--_marker-size);
      margin: calc(var(--_marker-size) / -2) 0 0 calc(var(--_marker-size) / -2);
      border-radius: 50%;
      background: var(--_marker-color);
      box-shadow: 0 0 0 1.5px var(--kakao-color-surface, #fff);
    }
    :host(:dir(rtl)) .mark { margin: calc(var(--_marker-size) / -2) calc(var(--_marker-size) / -2) 0 0; }

    /* Heatmap: a soft area above the track, the played part tinted. */
    .heat {
      display: none;
      position: absolute;
      left: 0;
      right: 0;
      bottom: calc(50% + var(--_track-height) / 2);
      height: var(--_heat-height);
      pointer-events: none;
    }
    .heat svg { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
    .heat .base { fill: var(--_heat-bg); }
    .heat .played { fill: var(--_heat-played-bg); }
    .heat-played { clip-path: inset(0 calc((1 - var(--_pos, 0)) * 100%) 0 0); }
    :host(:dir(rtl)) .heat svg { transform: scaleX(-1); }
    :host([data-rich][data-heat]) .heat { display: block; }

    .range {
      position: relative;
      width: 100%;
      min-width: 0;
      height: 100%;
      margin: 0;
      background: transparent;
      -webkit-appearance: none;
      appearance: none;
      cursor: pointer;
      touch-action: none;
    }
    .range:disabled { cursor: default; }
    .range:focus { outline: none; }
    .range:focus-visible {
      outline: 2px solid var(--kakao-color-focus, #2563eb);
      outline-offset: 2px;
      border-radius: var(--kakao-radius-xs, 4px);
    }
    .range::-webkit-slider-runnable-track { background: transparent; height: 100%; }
    .range::-moz-range-track { background: transparent; }
    .range::-webkit-slider-thumb {
      -webkit-appearance: none;
      width: var(--_thumb-size);
      height: var(--_thumb-size);
      margin-top: calc((max(var(--_thumb-size), 24px) - var(--_thumb-size)) / 2);
      border: 0;
      border-radius: 50%;
      background: var(--_thumb-bg);
    }
    .range::-moz-range-thumb {
      width: var(--_thumb-size);
      height: var(--_thumb-size);
      border: 0;
      border-radius: 50%;
      background: var(--_thumb-bg);
    }
    :host([data-state="error"]) .range::-webkit-slider-thumb { visibility: hidden; }
    :host([data-state="error"]) .range::-moz-range-thumb { visibility: hidden; }

    /* Hover preview: the time (and chapter or marker) under the pointer. */
    .preview {
      position: absolute;
      bottom: calc(100% + 4px);
      left: 0;
      transform: translateX(-50%);
      padding: 4px 8px;
      border-radius: var(--kakao-radius-sm, 6px);
      background: var(--_preview-bg);
      color: var(--_preview-color);
      font-size: var(--_caption-font-size);
      font-variant-numeric: tabular-nums;
      line-height: 1.3;
      white-space: nowrap;
      pointer-events: none;
      z-index: 1;
    }
    .preview[hidden] { display: none; }
    :host([data-rich][data-heat]) .preview { bottom: calc(50% + var(--_track-height) / 2 + var(--_heat-height) + 4px); }

    /* The chapter caption under the row (wide players with chapters). */
    .caption {
      display: none;
      margin-top: 2px;
      padding-inline-start: calc(var(--_button-size) + 2 * var(--_gap) + var(--_elapsed-width, 0px));
      font-size: var(--_caption-font-size);
      line-height: 1.3;
      color: var(--_time-color);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    :host([data-rich][data-chapters]) .caption { display: block; }

    @media (pointer: coarse) {
      .play { width: var(--_touch-button-size); height: var(--_touch-button-size); }
      .seek { height: max(var(--_touch-thumb-size), 44px); }
      .range::-webkit-slider-thumb {
        width: var(--_touch-thumb-size);
        height: var(--_touch-thumb-size);
        margin-top: calc((max(var(--_touch-thumb-size), 44px) - var(--_touch-thumb-size)) / 2);
      }
      .range::-moz-range-thumb { width: var(--_touch-thumb-size); height: var(--_touch-thumb-size); }
      .caption { padding-inline-start: calc(var(--_touch-button-size) + 2 * var(--_gap) + var(--_elapsed-width, 0px)); }
    }

    .sr {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip-path: inset(50%);
      white-space: nowrap;
    }
  </style>
  <div class="root" part="root">
    <span class="knob">
      <svg class="ring" aria-hidden="true" focusable="false"><circle class="ring-track" cx="50%" cy="50%" r="20" pathLength="100"/><circle class="ring-arc" cx="50%" cy="50%" r="20" pathLength="100"/></svg>
      <button class="play" part="button" type="button" aria-label="Play">
        <svg class="i-toggle" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path class="a" d="M7.5 5L13.75 8.6L13.75 15.4L7.5 19Z"/><path class="b" d="M13.75 8.6L19.5 12L19.5 12L13.75 15.4Z"/></svg>
        <svg class="i-pause" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="5.5" y="4.5" width="4" height="15"/><rect x="14.5" y="4.5" width="4" height="15"/></svg>
        <svg class="i-error" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="10.5" y="5" width="3" height="10" rx="1.5"/><circle cx="12" cy="18.5" r="1.8"/></svg>
      </button>
    </span>
    <span class="time elapsed" part="time" aria-hidden="true">0:00</span>
    <div class="seek" part="seek">
      <div class="heat" aria-hidden="true">
        <svg class="heat-base" viewBox="0 0 100 1" preserveAspectRatio="none" focusable="false"><path class="base" d=""/></svg>
        <svg class="heat-played" viewBox="0 0 100 1" preserveAspectRatio="none" focusable="false"><path class="played" d=""/></svg>
      </div>
      <div class="track"><div class="fill"></div></div>
      <div class="marks" aria-hidden="true"></div>
      <input class="range" type="range" min="0" max="1" step="any" value="0" aria-label="Position" aria-valuetext="0:00">
      <span class="preview" aria-hidden="true" hidden></span>
    </div>
    <span class="time total" part="time" aria-hidden="true">-:--</span>
  </div>
  <div class="caption" part="caption" aria-hidden="true"></div>
  <span class="sr compact-time"></span>
  <span class="sr" role="status" aria-live="polite"></span>
`;
const AUDIO_PLAYER_TEMPLATE = document.createElement('template');
AUDIO_PLAYER_TEMPLATE.innerHTML = AUDIO_PLAYER_FRAME;

/** True when the user asked for less motion: no icon pulse, morph or bounce (the bar still moves every frame). */
function reduceAudioMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * The press, from the shared tokens (tokens.css), as kakao-button reads them:
 * the play button squashes and bounces back, and the icon pulses, with the same
 * numbers as every other button.
 */
function kakaoAudioPress(el) {
  const cs = getComputedStyle(el);
  const raw = (name) => cs.getPropertyValue(name).trim();
  const num = (name, d) => { const v = parseFloat(raw(name)); return Number.isFinite(v) ? v : d; };
  const ms = (name, d) => {
    const v = raw(name);
    const f = parseFloat(v);
    if (!Number.isFinite(f)) return d;
    return /ms$/.test(v) ? f : /s$/.test(v) ? f * 1000 : d;
  };
  return {
    scale: num('--kakao-press-scale', 0.94),
    icon: num('--kakao-press-icon-scale', 0.78),
    down: ms('--kakao-press-duration', 110),
    up: ms('--kakao-release-duration', 220),
    easeDown: raw('--kakao-ease-press') || 'cubic-bezier(0.25, 1, 0.5, 1)',
    easeUp: raw('--kakao-ease-release') || 'cubic-bezier(0.34, 1.3, 0.64, 1)',
  };
}

/* Every connected player, so starting one can pause the others and a playlist
   can find its neighbours. */
const AUDIO_PLAYERS = new Set();

function kakaoAudioTime(s) {
  if (!Number.isFinite(s) || s < 0) return '-:--';
  const t = Math.floor(s);
  const h = Math.floor(t / 3600);
  const m = Math.floor((t % 3600) / 60);
  const sec = String(t % 60).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${sec}` : `${m}:${sec}`;
}

/** Seconds from a number or a "h:mm:ss" / "m:ss" / "ss.s" string; NaN otherwise. */
function kakaoAudioSeconds(v) {
  if (typeof v === 'number') return v;
  if (typeof v !== 'string' || !v.trim()) return NaN;
  const parts = v.trim().split(':').map(Number);
  if (parts.some((n) => !Number.isFinite(n))) return NaN;
  return parts.reduce((total, n) => total * 60 + n, 0);
}

/** WebVTT cues → [{ start, end, title }] (the cue text is the title). */
function kakaoAudioVtt(text) {
  const out = [];
  const blocks = String(text).replace(/\r/g, '').split(/\n\n+/);
  for (const block of blocks) {
    const lines = block.split('\n');
    const at = lines.findIndex((l) => l.includes('-->'));
    if (at < 0) continue;
    const [from, to] = lines[at].split('-->').map((s) => kakaoAudioSeconds(s.trim().split(/\s+/)[0]));
    const title = lines.slice(at + 1).join(' ').replace(/<[^>]*>/g, '').trim();
    if (Number.isFinite(from)) out.push({ start: from, end: Number.isFinite(to) ? to : undefined, title });
  }
  return out;
}

/** Chapters from any accepted form → sorted [{ start, end?, title }]. */
function kakaoAudioChapters(data) {
  if (typeof data === 'string') return kakaoAudioVtt(data);
  const list = Array.isArray(data) ? data : data && Array.isArray(data.chapters) ? data.chapters : [];
  return list
    .map((c) => (c && typeof c === 'object' ? {
      start: kakaoAudioSeconds(c.start !== undefined ? c.start : c.startTime),
      end: kakaoAudioSeconds(c.end !== undefined ? c.end : c.endTime),
      title: String(c.title !== undefined ? c.title : c.label || ''),
    } : null))
    .filter((c) => c && Number.isFinite(c.start) && c.start >= 0)
    .map((c) => (Number.isFinite(c.end) ? c : { start: c.start, title: c.title }))
    .sort((a, b) => a.start - b.start);
}

/** Markers → sorted [{ time, label }]. */
function kakaoAudioMarkers(data) {
  return (Array.isArray(data) ? data : [])
    .map((m) => {
      if (typeof m === 'number' || typeof m === 'string') return { time: kakaoAudioSeconds(m), label: '' };
      if (!m || typeof m !== 'object') return null;
      const time = kakaoAudioSeconds(m.time !== undefined ? m.time : m.start !== undefined ? m.start : m.startTime);
      return { time, label: String(m.label !== undefined ? m.label : m.title || '') };
    })
    .filter((m) => m && Number.isFinite(m.time) && m.time >= 0)
    .sort((a, b) => a.time - b.time);
}

/** A heatmap → numbers 0…1: a plain array, or audiowaveform's { data, channels } (min/max pairs per channel). */
function kakaoAudioHeat(data) {
  let values = [];
  if (Array.isArray(data)) {
    values = data.map(Number);
  } else if (data && Array.isArray(data.data)) {
    const step = 2 * Math.max(1, Number(data.channels) || 1);
    for (let i = 0; i + 1 < data.data.length; i += step) {
      let peak = 0;
      for (let j = i; j < i + step && j < data.data.length; j += 1) peak = Math.max(peak, Math.abs(Number(data.data[j]) || 0));
      values.push(peak);
    }
  }
  values = values.map((v) => (Number.isFinite(v) && v > 0 ? v : 0));
  const top = Math.max(0, ...values);
  return top > 0 ? values.map((v) => v / top) : [];
}

/** The heatmap's area as an SVG path in a 100 × 1 box, smoothed with midpoint curves. */
function kakaoAudioHeatPath(values) {
  const n = values.length;
  if (!n) return '';
  const pts = values.map((v, i) => [((i + 0.5) / n) * 100, 1 - Math.max(0, Math.min(1, v)) * 0.96]);
  const f = (x) => Math.round(x * 1000) / 1000;
  let d = `M0 1 L0 ${f(pts[0][1])} L${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 1; i < n; i += 1) {
    const [x0, y0] = pts[i - 1];
    const [x1, y1] = pts[i];
    const mx = (x0 + x1) / 2;
    d += ` C${f(mx)} ${f(y0)} ${f(mx)} ${f(y1)} ${f(x1)} ${f(y1)}`;
  }
  return `${d} L100 ${f(pts[n - 1][1])} L100 1 Z`;
}

class KakaoAudioPlayer extends HTMLElement {
  static get observedAttributes() {
    return ['src', 'label', 'preload', 'loop', 'disabled', 'layout', 'chapters', 'markers', 'heatmap', 'playlist', 'next'];
  }

  constructor() {
    super();
    // A declarative shadow root (the server pasted the frame) is already
    // attached: the first connect adopts it. Otherwise build it there.
    this._adopted = !!this.shadowRoot && !!this.shadowRoot.querySelector('.root .play');
    this._shadow = this.shadowRoot || this.attachShadow({ mode: 'open' });
    this._audio = new Audio();
    this._audio.preload = 'none';
    this._seeking = false;
    this._seekFrom = 0;
    this._chapters = [];
    this._markers = [];
    this._heat = [];
    this._chapterIndex = -1;
    this._raf = 0; // the per-frame progress loop while playing
    this._shown = -1; // the time last drawn by it
    this._clock = NaN;
    this._clockAt = 0;
    this._loads = {}; // the latest URL fetch per data attribute, so an older answer can't win

    this._onClick = () => this.toggle();
    this._onPress = (e) => {
      if (this._btn.disabled) return;
      if (e.button === 0) {
        try { this._btn.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ }
      }
      this._press(true);
    };
    this._onRelease = () => this._press(false);
    this._onInput = this._onInput.bind(this);
    this._onChange = this._onChange.bind(this);
    this._onKeyDown = this._onKeyDown.bind(this);
    this._onPointerDown = () => { this._seeking = true; this._seekFrom = this._audio.currentTime || 0; };
    this._onPointerMove = this._onPointerMove.bind(this);
    this._onPointerLeave = () => { if (!this._seeking) this._preview.hidden = true; };
    this._onAudio = this._onAudio.bind(this);
    this._onResize = this._onResize.bind(this);
    this._onChildren = () => this._readTrack();
  }

  // ─── Lifecycle ──────────────────────────────────────────────────────────────

  connectedCallback() {
    if (this._adopted) this._adopted = false;
    else if (!this._shadow.querySelector('.root .knob')) {
      this._shadow.replaceChildren(AUDIO_PLAYER_TEMPLATE.content.cloneNode(true));
    }
    const s = this._shadow;
    this._btn = s.querySelector('.play');
    this._range = s.querySelector('.range');
    this._elapsed = s.querySelector('.elapsed');
    this._total = s.querySelector('.total');
    this._status = s.querySelector('[role="status"]');
    this._compactTime = s.querySelector('.compact-time');
    this._seekEl = s.querySelector('.seek');
    this._track = s.querySelector('.track');
    this._marks = s.querySelector('.marks');
    this._preview = s.querySelector('.preview');
    this._caption = s.querySelector('.caption');
    this._knob = s.querySelector('.knob');
    this._root = s.querySelector('.root');
    this._ring = s.querySelector('.ring');
    this._ringArc = s.querySelector('.ring-arc');
    if (!this._compactTime.id) this._compactTime.id = 'time';
    this._btn.setAttribute('aria-describedby', this._compactTime.id);

    this._btn.addEventListener('click', this._onClick);
    this._btn.addEventListener('pointerdown', this._onPress);
    for (const t of ['pointerup', 'pointercancel', 'pointerleave']) this._btn.addEventListener(t, this._onRelease);
    this._btn.addEventListener('keydown', this._onKeyDown);
    this._range.addEventListener('input', this._onInput);
    this._range.addEventListener('change', this._onChange);
    this._range.addEventListener('keydown', this._onKeyDown);
    this._range.addEventListener('pointerdown', this._onPointerDown);
    this._seekEl.addEventListener('pointermove', this._onPointerMove);
    this._seekEl.addEventListener('pointerleave', this._onPointerLeave);
    for (const t of ['play', 'pause', 'ended', 'timeupdate', 'durationchange', 'loadedmetadata', 'error'])
      this._audio.addEventListener(t, this._onAudio);

    this._syncAttributes();
    for (const name of ['chapters', 'markers', 'heatmap']) this._readData(name);
    this._readTrack();
    this._childObserver = new MutationObserver(this._onChildren);
    this._childObserver.observe(this, { childList: true, subtree: true, attributes: true, attributeFilter: ['src', 'kind'] });
    AUDIO_PLAYERS.add(this);
    this._resizeObserver = new ResizeObserver(this._onResize);
    this._resizeObserver.observe(this);
    this._update();
  }

  disconnectedCallback() {
    AUDIO_PLAYERS.delete(this);
    this._stopTick();
    this._audio.pause();
    this._resizeObserver?.disconnect();
    this._childObserver?.disconnect();
    this._btn?.removeEventListener('click', this._onClick);
    this._btn?.removeEventListener('pointerdown', this._onPress);
    for (const t of ['pointerup', 'pointercancel', 'pointerleave']) this._btn?.removeEventListener(t, this._onRelease);
    this._btn?.removeEventListener('keydown', this._onKeyDown);
    this._range?.removeEventListener('input', this._onInput);
    this._range?.removeEventListener('change', this._onChange);
    this._range?.removeEventListener('keydown', this._onKeyDown);
    this._range?.removeEventListener('pointerdown', this._onPointerDown);
    this._seekEl?.removeEventListener('pointermove', this._onPointerMove);
    this._seekEl?.removeEventListener('pointerleave', this._onPointerLeave);
    for (const t of ['play', 'pause', 'ended', 'timeupdate', 'durationchange', 'loadedmetadata', 'error'])
      this._audio.removeEventListener(t, this._onAudio);
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal || !this._btn) return;
    if (name === 'src') {
      this._audio.pause();
      this._setState('');
    }
    if (name === 'chapters' || name === 'markers' || name === 'heatmap') {
      this._readData(name);
      return;
    }
    if (name === 'layout') this._onResize();
    this._syncAttributes();
    this._update();
  }

  _syncAttributes() {
    const pre = this.getAttribute('preload');
    this._audio.preload = pre === 'metadata' || pre === 'auto' ? pre : 'none';
    this._audio.loop = this.hasAttribute('loop');
    const src = this.getAttribute('src') || '';
    if (this._audio.getAttribute('src') !== src) {
      if (src) this._audio.src = src;
      else this._audio.removeAttribute('src');
    }
    const off = this.hasAttribute('disabled');
    this._btn.disabled = off;
    this._range.disabled = off || this.dataset.state === 'error';
    this._label = this.getAttribute('label') || '';
  }

  // ─── Chapters, markers, heatmap ─────────────────────────────────────────────

  /**
   * Reads a data attribute: inline JSON, or a URL fetched (JSON, or WebVTT for
   * chapters). A newer value wins over a fetch still on its way.
   */
  _readData(name) {
    const raw = (this.getAttribute(name) || '').trim();
    const token = (this._loads[name] = {});
    const apply = (data) => {
      if (this._loads[name] === token) this._setData(name, data);
    };
    if (!raw) {
      // Without the attribute, chapters may still come from a <track>.
      if (name === 'chapters' && this._trackSrc) return;
      apply(null);
      return;
    }
    if (raw[0] === '[' || raw[0] === '{') {
      try {
        apply(JSON.parse(raw));
      } catch (_) {
        apply(null);
      }
      return;
    }
    this._fetchData(raw).then(apply, () => apply(null));
  }

  _fetchData(url) {
    return fetch(new URL(url, document.baseURI)).then((r) => {
      if (!r.ok) throw new Error(String(r.status));
      return r.text();
    }).then((text) => {
      const t = text.trim();
      return t[0] === '[' || t[0] === '{' ? JSON.parse(t) : t;
    });
  }

  /** A <track kind="chapters" src> child: its file gives the chapters (unless the attribute does). */
  _readTrack() {
    const track = this.querySelector('track[kind="chapters"][src]');
    const src = track ? track.getAttribute('src') : '';
    if (src === (this._trackSrc || '')) return;
    this._trackSrc = src;
    if (this.hasAttribute('chapters')) return;
    if (!src) {
      this._setData('chapters', null);
      return;
    }
    const token = (this._loads.chapters = {});
    this._fetchData(src).then(
      (data) => { if (this._loads.chapters === token) this._setData('chapters', data); },
      () => { if (this._loads.chapters === token) this._setData('chapters', null); }
    );
  }

  _setData(name, data) {
    if (name === 'chapters') {
      this._chapters = data == null ? [] : kakaoAudioChapters(data);
      this._chapterIndex = -1;
    } else if (name === 'markers') {
      this._markers = data == null ? [] : kakaoAudioMarkers(data);
    } else if (name === 'heatmap') {
      this._heat = data == null ? [] : kakaoAudioHeat(data);
      const d = kakaoAudioHeatPath(this._heat);
      this._shadow.querySelector('.heat .base').setAttribute('d', d);
      this._shadow.querySelector('.heat .played').setAttribute('d', d);
      this.toggleAttribute('data-heat', this._heat.length > 1);
    }
    this._drawBar();
    this._update();
  }

  /** Chapters as [{ start, end, title }] with ends filled in (the next start, or the duration). */
  _chapterList() {
    const dur = this._audio.duration;
    return this._chapters.map((c, i) => {
      const next = this._chapters[i + 1];
      const end = Number.isFinite(c.end) ? c.end : next ? next.start : Number.isFinite(dur) ? dur : Infinity;
      return { start: c.start, end, title: c.title };
    });
  }

  _chapterAt(t) {
    const list = this._chapterList();
    for (let i = list.length - 1; i >= 0; i -= 1) {
      if (t >= list[i].start) return { index: i, ...list[i] };
    }
    return null;
  }

  /** The chapter gaps (a mask on the track) and the marker dots; they need the duration. */
  _drawBar() {
    const dur = this._audio.duration;
    const known = Number.isFinite(dur) && dur > 0;
    const starts = known ? this._chapters.map((c) => c.start / dur).filter((p) => p > 0.001 && p < 0.999) : [];
    this.toggleAttribute('data-chapters', this._chapters.length > 0);
    if (starts.length) {
      // Right-to-left: the same stops, measured from the right.
      const side = getComputedStyle(this).direction === 'rtl' ? 'to left' : 'to right';
      const stops = ['#000 0'];
      for (const p of starts) {
        const at = `${(p * 100).toFixed(3)}%`;
        stops.push(`#000 calc(${at} - var(--_chapter-gap) / 2)`, `transparent calc(${at} - var(--_chapter-gap) / 2)`,
          `transparent calc(${at} + var(--_chapter-gap) / 2)`, `#000 calc(${at} + var(--_chapter-gap) / 2)`);
      }
      this._track.style.setProperty('--_chapters', `linear-gradient(${side}, ${stops.join(', ')})`);
    } else {
      this._track.style.removeProperty('--_chapters');
    }
    this._marks.replaceChildren(...(known ? this._markers : []).filter((m) => m.time <= dur).map((m) => {
      const dot = document.createElement('span');
      dot.className = 'mark';
      dot.style.insetInlineStart = `${(m.time / dur) * 100}%`;
      return dot;
    }));
  }

  // ─── Playlist ───────────────────────────────────────────────────────────────

  _playlist() {
    const name = this.getAttribute('playlist');
    if (!name) return [];
    return [...AUDIO_PLAYERS]
      .filter((p) => p.getAttribute('playlist') === name)
      .sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
  }

  get nextPlayer() {
    const id = this.getAttribute('next');
    if (id) {
      const el = this.getRootNode().getElementById?.(id) || document.getElementById(id);
      return el && el.localName === 'kakao-audio-player' && el !== this ? el : null;
    }
    const list = this._playlist();
    const i = list.indexOf(this);
    return i >= 0 && i < list.length - 1 ? list[i + 1] : null;
  }

  get previousPlayer() {
    const list = this._playlist();
    const i = list.indexOf(this);
    return i > 0 ? list[i - 1] : null;
  }

  playNext() {
    const next = this.nextPlayer;
    if (!next) return Promise.resolve();
    this.pause();
    next.seek(0);
    return next.play();
  }

  playPrevious() {
    const prev = this.previousPlayer;
    if (!prev) return Promise.resolve();
    this.pause();
    prev.seek(0);
    return prev.play();
  }

  // ─── Rendering ──────────────────────────────────────────────────────────────

  _named(word) {
    return this._label ? `${word} ${this._label}` : word;
  }

  _setState(state) {
    if (state) this.dataset.state = state;
    else delete this.dataset.state;
  }

  _update(at) {
    const a = this._audio;
    const dur = a.duration;
    const known = Number.isFinite(dur) && dur > 0;
    const ticking = !this._seeking && this._raf && !a.paused && this._shown >= 0;
    const t = at !== undefined ? at : this._seeking ? Number(this._range.value) : ticking ? this._shown : a.currentTime || 0;
    const chapter = this._chapters.length ? this._chapterAt(t) : null;
    const compact = this.dataset.layout === 'compact';
    this._btn.setAttribute('aria-label', this._named(this.dataset.state === 'error' ? "Can't play" : a.paused ? 'Play' : 'Pause'));
    this._range.setAttribute('aria-label', this._named('Position'));
    this._range.max = known ? String(dur) : '1';
    if (!this._seeking) this._range.value = String(known ? t : 0);
    const before = this._elapsed.textContent;
    this._elapsed.textContent = kakaoAudioTime(t);
    if (before.length !== this._elapsed.textContent.length) this._onResize();
    this._total.textContent = known ? kakaoAudioTime(dur) : '-:--';
    const spoken = (known ? `${kakaoAudioTime(t)} of ${kakaoAudioTime(dur)}` : kakaoAudioTime(t))
      + (chapter && chapter.title ? `, ${chapter.title}` : '');
    this._range.setAttribute('aria-valuetext', spoken);
    // The compact widget has no seek bar: its button describes the position and seeks by key.
    this._compactTime.textContent = compact ? spoken : '';
    if (compact) this._btn.setAttribute('aria-keyshortcuts', 'ArrowLeft ArrowRight Home End PageUp PageDown');
    else this._btn.removeAttribute('aria-keyshortcuts');
    this._setPos(known ? Math.min(1, t / dur) : 0);
    this._caption.textContent = chapter ? chapter.title : '';

    const index = chapter ? chapter.index : -1;
    if (index !== this._chapterIndex) {
      const first = this._chapterIndex === -1 && !a.played?.length;
      this._chapterIndex = index;
      if (chapter && !first) this._emit('audio-chapter', { index, start: chapter.start, end: chapter.end, title: chapter.title });
    }
  }

  /** The played fraction: one custom property on .root feeds the fill, the ring and the heatmap. */
  _setPos(p) {
    this._root.style.setProperty('--_pos', String(p));
    this._ringArc.style.strokeDasharray = `${(p * 100).toFixed(3)} 200`;
    this._ring.classList.toggle('on', p > 0);
  }

  /** The ring's radius: half the knob, less half the stroke, so it sits in the knob's padding. */
  _sizeRing() {
    const size = this._knob.offsetWidth;
    if (!size) return;
    const width = parseFloat(getComputedStyle(this).getPropertyValue('--_ring-width')) || 3;
    const r = String(Math.max(0, size / 2 - width / 2));
    for (const c of this._ring.querySelectorAll('circle')) if (c.getAttribute('r') !== r) c.setAttribute('r', r);
  }

  /**
   * While playing, the bar, the ring and the thumb follow the audio every frame
   * (timeupdate alone comes about four times a second, which steps). The media
   * clock is read each frame and carried forward between its own updates, never
   * backwards. Also under reduced motion: a steady bar is information, not
   * decoration, and stepping four times a second reads as stuck.
   */
  _startTick() {
    if (this._raf) return;
    const step = (now) => {
      this._raf = requestAnimationFrame(step);
      this._tick(now);
    };
    this._raf = requestAnimationFrame(step);
  }

  _stopTick() {
    if (this._raf) cancelAnimationFrame(this._raf);
    this._raf = 0;
    this._shown = -1;
    this._clock = NaN;
    this._clockMoved = false;
  }

  _tick(now) {
    const a = this._audio;
    const dur = a.duration;
    if (this._seeking || a.paused || !Number.isFinite(dur) || dur <= 0) return;
    const ct = a.currentTime;
    if (ct !== this._clock) {
      // The first reading after a start or seek only anchors; a change after
      // that proves the audio is really running.
      if (Number.isFinite(this._clock)) this._clockMoved = true;
      this._clock = ct;
      this._clockAt = now;
    }
    // Carry the clock forward only once it has moved since the start or seek
    // (output starts a moment after play), while the audio really plays (loaded,
    // not seeking), and at most a quarter second past its last reading: while
    // the file loads or stalls the bar waits instead of running ahead and
    // then holding for the audio to catch up.
    const flowing = this._clockMoved && a.readyState >= 3 && !a.seeking;
    const ahead = flowing ? Math.min(0.25, ((now - this._clockAt) / 1000) * (a.playbackRate || 1)) : 0;
    let t = Math.min(dur, ct + ahead);
    // A fresh clock reading a hair behind the carried-forward time: hold, don't step back.
    if (t < this._shown && this._shown - t < 0.3) t = this._shown;
    this._shown = t;
    this._setPos(t / dur);
    this._range.value = String(t);
    if (kakaoAudioTime(t) !== this._elapsed.textContent) this._update(t);
  }

  /**
   * The kakao buttons' press: the button (with the compact ring) squashes while
   * held and bounces back on release, from wherever it is (interruption-safe).
   */
  _press(pressed) {
    const knob = this._knob;
    if (!knob) return;
    const m = kakaoAudioPress(this);
    const target = pressed ? m.scale : 1;
    if (reduceAudioMotion()) {
      knob.style.transform = pressed ? `scale(${target})` : '';
      return;
    }
    const cur = getComputedStyle(knob).transform.match(/matrix\(([^,]+)/);
    const from = cur ? parseFloat(cur[1]) || 1 : 1;
    if (from === target && !this._pressAnim) return;
    if (this._pressAnim) this._pressAnim.cancel();
    this._pressAnim = knob.animate(
      [{ transform: `scale(${from})` }, { transform: `scale(${target})` }],
      pressed
        ? { duration: m.down, easing: m.easeDown, fill: 'forwards' }
        : { duration: m.up, easing: m.easeUp, fill: 'forwards' }
    );
    if (!pressed) {
      const anim = this._pressAnim;
      anim.onfinish = () => {
        if (this._pressAnim === anim) {
          anim.cancel();
          this._pressAnim = null;
        }
      };
    }
  }

  /** The press pulse of the kakao buttons, on the icon: squash, then bounce back. Click and script alike. */
  _pulseIcon() {
    if (reduceAudioMotion() || !this._btn) return;
    const m = kakaoAudioPress(this);
    const total = m.down + m.up;
    for (const svg of this._btn.querySelectorAll('svg')) {
      svg.animate(
        [
          { transform: 'scale(1)', easing: m.easeDown },
          { transform: `scale(${m.icon})`, offset: m.down / total, easing: m.easeUp },
          { transform: 'scale(1)' },
        ],
        { duration: total }
      );
    }
  }

  _onResize(entries) {
    const w = entries?.[0]?.contentRect.width ?? this.clientWidth;
    if (!w) return;
    const cs = getComputedStyle(this);
    const px = (prop) => parseFloat(cs.getPropertyValue(prop)) || 0;
    const seekMin = parseFloat(getComputedStyle(this._seekEl).minWidth) || px('--_seek-min-width');
    const gap = parseFloat(getComputedStyle(this._shadow.querySelector('.root')).columnGap) || 0;
    const time = this._elapsed.offsetWidth;
    const button = this._btn.offsetWidth;
    const needFull = button + 2 * time + seekMin + 3 * gap;
    const needNarrow = button + time + seekMin + 2 * gap;
    const mode = this.getAttribute('layout');
    let layout;
    if (mode === 'compact') layout = 'compact';
    else if (w >= needFull) layout = 'full';
    else if (w >= needNarrow || mode === 'full') layout = 'narrow';
    else layout = 'compact';
    const changed = this.dataset.layout !== layout;
    this.dataset.layout = layout;
    if (layout === 'compact') this._sizeRing();
    // Narrower than the widget itself: only the button and its ring.
    const knob = button + 2 * (px('--_ring-width') + 2);
    this.toggleAttribute('data-bare', layout === 'compact' && mode !== 'compact' && w < knob + gap + time);
    // Chapters' caption and the heatmap only when the row has room to spare.
    const richMin = px('--_rich-min-width') || 320;
    this.toggleAttribute('data-rich', layout === 'full' && w >= richMin);
    this._caption.style.setProperty('--_elapsed-width', `${time}px`);
    if (changed) this._update();
  }

  _emit(name, detail = {}, cancelable = false) {
    return this.dispatchEvent(new CustomEvent(name, { bubbles: true, composed: true, cancelable, detail }));
  }

  // ─── Audio and input events ─────────────────────────────────────────────────

  _onAudio(e) {
    const a = this._audio;
    switch (e.type) {
      case 'play':
        for (const p of AUDIO_PLAYERS) {
          if (p === this || p.paused) continue;
          p._quietPause = true; // paused by this one starting: no pulse there
          p.pause();
        }
        this._setState('playing');
        this._pulseIcon();
        this._startTick();
        this._emit('audio-play', { time: a.currentTime });
        break;
      case 'pause':
        this._stopTick();
        if (this.dataset.state !== 'error') this._setState('');
        if (!a.ended && !this._quietPause) this._pulseIcon();
        this._quietPause = false;
        this._emit('audio-pause', { time: a.currentTime });
        break;
      case 'ended':
        if (!a.loop) {
          a.currentTime = 0;
          this._setState('');
          const next = this.nextPlayer;
          const go = this._emit('audio-ended', { next }, true);
          if (go && next) {
            next.seek(0);
            next.play();
          }
        }
        break;
      case 'durationchange':
      case 'loadedmetadata':
        this._drawBar();
        break;
      case 'error':
        this._setState('error');
        this._range.disabled = true;
        this._status.textContent = this._named("Can't play");
        this._emit('audio-error', { src: this.getAttribute('src') || '' });
        break;
    }
    this._update();
  }

  _onInput() {
    if (!this._seeking) { this._seeking = true; this._seekFrom = this._audio.currentTime || 0; }
    this._update();
  }

  _onChange() {
    const to = Number(this._range.value);
    this._seeking = false;
    this._preview.hidden = true;
    this._commitSeek(to, this._seekFrom);
  }

  /** The hover preview: the time under the pointer, with its chapter, or a marker's label near it. */
  _onPointerMove(e) {
    const dur = this._audio.duration;
    if (!Number.isFinite(dur) || dur <= 0 || this.hasAttribute('disabled') || this.dataset.state === 'error') return;
    if (e.pointerType !== 'mouse' && !this._seeking) return;
    const rect = this._range.getBoundingClientRect();
    if (!rect.width) return;
    const rtl = getComputedStyle(this).direction === 'rtl';
    let p = (e.clientX - rect.left) / rect.width;
    p = Math.max(0, Math.min(1, rtl ? 1 - p : p));
    const t = p * dur;
    const near = this._markers.find((m) => Math.abs(m.time - t) / dur < 0.015 && m.label);
    const chapter = this._chapters.length ? this._chapterAt(t) : null;
    const extra = near ? near.label : chapter ? chapter.title : '';
    this._preview.textContent = extra ? `${kakaoAudioTime(near ? near.time : t)} · ${extra}` : kakaoAudioTime(t);
    this._preview.hidden = false;
    const half = this._preview.offsetWidth / 2;
    const x = Math.max(half, Math.min(rect.width - half, e.clientX - rect.left));
    this._preview.style.left = `${x}px`;
  }

  _onKeyDown(e) {
    // On the play button only in the compact widget, where it stands in for the seek bar.
    if (e.currentTarget === this._btn && this.dataset.layout !== 'compact') return;
    const dur = this._audio.duration;
    if (!Number.isFinite(dur) || dur <= 0) return;
    const now = this._audio.currentTime || 0;
    const rtl = getComputedStyle(this).direction === 'rtl';
    const chapters = this._chapters.length > 0;
    let to = null;
    switch (e.key) {
      case 'ArrowRight': to = now + (rtl ? -5 : 5); break;
      case 'ArrowLeft': to = now + (rtl ? 5 : -5); break;
      case 'ArrowUp': to = now + 5; break;
      case 'ArrowDown': to = now - 5; break;
      case 'PageUp': to = chapters ? this._chapterStart(1, now) : now + dur / 10; break;
      case 'PageDown': to = chapters ? this._chapterStart(-1, now) : now - dur / 10; break;
      case 'Home': to = 0; break;
      case 'End': to = dur; break;
      default: return;
    }
    e.preventDefault();
    if (to !== null) this._commitSeek(to, now);
  }

  /** The start of the next (1) or previous (-1) chapter from t; previous goes to the current one's start first. */
  _chapterStart(dir, t) {
    const list = this._chapterList();
    if (!list.length) return null;
    const cur = this._chapterAt(t);
    const i = cur ? cur.index : -1;
    if (dir > 0) return i + 1 < list.length ? list[i + 1].start : null;
    if (cur && t - cur.start > 3) return cur.start;
    return i > 0 ? list[i - 1].start : 0;
  }

  _commitSeek(to, from) {
    const dur = this._audio.duration;
    if (!Number.isFinite(dur)) return;
    const t = Math.max(0, Math.min(dur, to));
    this._audio.currentTime = t;
    this._shown = -1; // the frame loop starts again from the new position
    this._clock = NaN;
    this._clockMoved = false;
    this._update();
    this._emit('audio-seek', { time: t, previous: from });
  }

  // ─── Public API ─────────────────────────────────────────────────────────────

  get paused() { return this._audio.paused; }
  get duration() { return this._audio.duration; }
  get currentTime() { return this._audio.currentTime; }
  set currentTime(v) { this.seek(v); }

  get chapters() { return this._chapterList(); }
  set chapters(v) { this._loads.chapters = {}; this._setData('chapters', v); }
  get markers() { return this._markers.map((m) => ({ ...m })); }
  set markers(v) { this._loads.markers = {}; this._setData('markers', v); }
  get heatmap() { return this._heat.slice(); }
  set heatmap(v) { this._loads.heatmap = {}; this._setData('heatmap', v); }
  get currentChapter() {
    return this._chapters.length ? this._chapterAt(this._audio.currentTime || 0) : null;
  }

  play() {
    if (this.hasAttribute('disabled')) return Promise.resolve();
    if (this.dataset.state === 'error') {
      this._setState('');
      this._range.disabled = false;
      this._audio.load();
    }
    return this._audio.play().catch(() => {});
  }

  pause() { this._audio.pause(); }

  toggle() { return this._audio.paused ? this.play() : this.pause(); }

  seek(s) {
    const from = this._audio.currentTime || 0;
    if (Number.isFinite(this._audio.duration)) this._commitSeek(Number(s) || 0, from);
    else this._audio.currentTime = Math.max(0, Number(s) || 0);
  }

  nextChapter() {
    const to = this._chapterStart(1, this._audio.currentTime || 0);
    if (to !== null) this.seek(to);
  }

  previousChapter() {
    const to = this._chapterStart(-1, this._audio.currentTime || 0);
    if (to !== null) this.seek(to);
  }
}

if (!customElements.get('kakao-audio-player')) {
  /** The first frame (see AUDIO_PLAYER_FRAME), for tools/export-first-frames.js. */
  KakaoAudioPlayer.firstFrame = () => AUDIO_PLAYER_FRAME.trim();

  customElements.define('kakao-audio-player', KakaoAudioPlayer);
}
