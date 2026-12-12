// Public-domain Christmas carols, written as note lists and played with a soft music-box synth.
// [note, beats]; 'R' = rest. Nothing is downloaded: it all works offline.
const N = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
export function freq(n) {
  if (n === 'R') return 0;
  const m = /^([A-G])(s|b)?(\d)$/.exec(n); const semi = N[m[1]] + (m[2] === 's' ? 1 : m[2] === 'b' ? -1 : 0);
  return 440 * Math.pow(2, (semi + (+m[3] + 1) * 12 - 69) / 12);
}

export const SONGS = [
  { id: 'jingle', name: { en: 'Jingle Bells', ar: 'جِنجل بيلز' }, bpm: 150, notes: [
    ['E5', 1], ['E5', 1], ['E5', 2], ['E5', 1], ['E5', 1], ['E5', 2], ['E5', 1], ['G5', 1], ['C5', 1.5], ['D5', 0.5], ['E5', 4],
    ['F5', 1], ['F5', 1], ['F5', 1.5], ['F5', 0.5], ['F5', 1], ['E5', 1], ['E5', 1], ['E5', 0.5], ['E5', 0.5], ['E5', 1], ['D5', 1], ['D5', 1], ['E5', 1], ['D5', 2], ['G5', 2],
    ['E5', 1], ['E5', 1], ['E5', 2], ['E5', 1], ['E5', 1], ['E5', 2], ['E5', 1], ['G5', 1], ['C5', 1.5], ['D5', 0.5], ['E5', 4],
    ['F5', 1], ['F5', 1], ['F5', 1.5], ['F5', 0.5], ['F5', 1], ['E5', 1], ['E5', 1], ['E5', 0.5], ['E5', 0.5], ['G5', 1], ['G5', 1], ['F5', 1], ['D5', 1], ['C5', 4], ['R', 2]] },
  { id: 'silent', name: { en: 'Silent Night', ar: 'ليلة هادئة' }, bpm: 84, notes: [
    ['G4', 1.5], ['A4', 0.5], ['G4', 1], ['E4', 3], ['G4', 1.5], ['A4', 0.5], ['G4', 1], ['E4', 3],
    ['D5', 2], ['D5', 1], ['B4', 3], ['C5', 2], ['C5', 1], ['G4', 3],
    ['A4', 2], ['A4', 1], ['C5', 1.5], ['B4', 0.5], ['A4', 1], ['G4', 1.5], ['A4', 0.5], ['G4', 1], ['E4', 3],
    ['A4', 2], ['A4', 1], ['C5', 1.5], ['B4', 0.5], ['A4', 1], ['G4', 1.5], ['A4', 0.5], ['G4', 1], ['E4', 3],
    ['D5', 2], ['D5', 1], ['F5', 1.5], ['D5', 0.5], ['B4', 1], ['C5', 3], ['E5', 3],
    ['C5', 1], ['G4', 1], ['E4', 1], ['G4', 1.5], ['F4', 0.5], ['D4', 1], ['C4', 3], ['R', 3]] },
  { id: 'wewish', name: { en: 'We Wish You a Merry Christmas', ar: 'نتمنى لكم عيداً سعيداً' }, bpm: 132, notes: [
    ['D4', 1], ['G4', 1], ['G4', 0.5], ['A4', 0.5], ['G4', 0.5], ['Fs4', 0.5], ['E4', 1], ['E4', 1],
    ['E4', 1], ['A4', 1], ['A4', 0.5], ['B4', 0.5], ['A4', 0.5], ['G4', 0.5], ['Fs4', 1], ['D4', 1],
    ['D4', 1], ['B4', 1], ['B4', 0.5], ['C5', 0.5], ['B4', 0.5], ['A4', 0.5], ['G4', 1], ['E4', 1],
    ['D4', 0.5], ['D4', 0.5], ['E4', 1], ['A4', 1], ['Fs4', 1], ['G4', 2], ['R', 1]] },
  { id: 'deck', name: { en: 'Deck the Halls', ar: 'زيّنوا القاعات' }, bpm: 140, notes: [
    ['G5', 1.5], ['F5', 0.5], ['E5', 1], ['D5', 1], ['C5', 1], ['D5', 1], ['E5', 1], ['C5', 1],
    ['D5', 0.5], ['E5', 0.5], ['F5', 0.5], ['D5', 0.5], ['E5', 1.5], ['D5', 0.5], ['C5', 1], ['B4', 1], ['C5', 2], ['R', 1],
    ['G5', 1.5], ['F5', 0.5], ['E5', 1], ['D5', 1], ['C5', 1], ['D5', 1], ['E5', 1], ['C5', 1],
    ['D5', 0.5], ['E5', 0.5], ['F5', 0.5], ['D5', 0.5], ['E5', 1.5], ['D5', 0.5], ['C5', 1], ['B4', 1], ['C5', 2], ['R', 2]] },
  { id: 'joy', name: { en: 'Joy to the World', ar: 'ابتهجي أيتها الأرض' }, bpm: 130, notes: [
    ['C5', 1.5], ['B4', 0.75], ['A4', 0.25], ['G4', 1.5], ['F4', 0.5], ['E4', 1], ['D4', 1], ['C4', 3],
    ['G4', 1], ['A4', 1.5], ['A4', 0.5], ['B4', 1.5], ['B4', 0.5], ['C5', 3],
    ['C5', 0.5], ['C5', 0.5], ['B4', 0.5], ['A4', 0.5], ['G4', 1.5], ['C5', 0.5], ['C5', 0.5], ['B4', 0.5], ['A4', 0.5], ['G4', 1.5],
    ['G4', 1], ['G4', 1], ['G4', 1], ['G4', 1], ['G4', 0.5], ['A4', 0.5], ['B4', 1.5], ['A4', 0.5], ['G4', 0.5], ['F4', 0.5], ['E4', 1], ['G4', 1], ['G4', 1],
    ['A4', 0.5], ['G4', 0.5], ['F4', 0.5], ['E4', 0.5], ['F4', 1], ['E4', 1], ['C5', 1], ['G4', 1], ['A4', 0.5], ['B4', 0.5], ['C5', 3], ['R', 2]] },
  { id: 'chimes', name: { en: 'Winter Chimes', ar: 'أجراس الشتاء' }, bpm: 96, notes: [
    ['C5', 1], ['E5', 1], ['G5', 1], ['E5', 1], ['A4', 1], ['C5', 1], ['E5', 1], ['C5', 1],
    ['F4', 1], ['A4', 1], ['C5', 1], ['A4', 1], ['G4', 1], ['B4', 1], ['D5', 1], ['B4', 1],
    ['C5', 1], ['E5', 1], ['G5', 1], ['C6', 1], ['G5', 1], ['E5', 1], ['C5', 2], ['R', 2]] },
];

/** Music-box style player with a small look-ahead scheduler. */
export class SongPlayer {
  constructor(onEnd) { this.ctx = null; this.master = null; this.timer = null; this.song = null; this.i = 0; this.nextT = 0; this.onEnd = onEnd; this.playing = false; }
  ensure() {
    if (!this.ctx || this.ctx.state === 'closed') {
      const A = window.AudioContext || window.webkitAudioContext; this.ctx = new A();
      this.master = this.ctx.createGain(); this.master.gain.value = 0.5; this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
  }
  tone(f, t, dur) {
    const c = this.ctx; const o1 = c.createOscillator(), o2 = c.createOscillator(), g = c.createGain();
    o1.type = 'sine'; o2.type = 'triangle'; o1.frequency.value = f; o2.frequency.value = f * 2;
    const g2 = c.createGain(); g2.gain.value = 0.25; o2.connect(g2); g2.connect(g); o1.connect(g); g.connect(this.master);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.32, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(0.35, dur * 1.6));
    o1.start(t); o2.start(t); o1.stop(t + dur * 1.7 + 0.1); o2.stop(t + dur * 1.7 + 0.1);
    // soft low companion
    const o3 = c.createOscillator(), g3 = c.createGain(); o3.type = 'sine'; o3.frequency.value = f / 2; o3.connect(g3); g3.connect(this.master);
    g3.gain.setValueAtTime(0.0001, t); g3.gain.exponentialRampToValueAtTime(0.1, t + 0.03); g3.gain.exponentialRampToValueAtTime(0.0001, t + dur * 1.4 + 0.2); o3.start(t); o3.stop(t + dur * 1.5 + 0.3);
  }
  play(song, restart = true) {
    this.ensure(); this.stop();
    this.song = song; if (restart) this.i = 0; this.playing = true; this.nextT = this.ctx.currentTime + 0.15;
    this.timer = setInterval(() => this.pump(), 120); this.pump();
  }
  pump() {
    if (!this.playing) return; const c = this.ctx; const beat = 60 / this.song.bpm;
    while (this.nextT < c.currentTime + 0.5) {
      if (this.i >= this.song.notes.length) { this.stop(); this.onEnd?.(); return; }
      const [n, b] = this.song.notes[this.i++]; const f = freq(n);
      if (f) this.tone(f, this.nextT, b * beat); this.nextT += b * beat;
    }
  }
  stop() { clearInterval(this.timer); this.timer = null; this.playing = false; }
  pause() { this.stop(); this.i = Math.max(0, this.i - 1); try { this.ctx?.suspend(); } catch { /* ignore */ } }
  dispose() { this.stop(); try { this.ctx?.close(); } catch { /* ignore */ } this.ctx = null; }
}
