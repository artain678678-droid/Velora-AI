import { useEffect, useRef, useState } from 'react';

interface Props {
  progression: number[];
  bpm: number;
  durationSec: number;
}

export function MusicPlayer({ progression, bpm, durationSec }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number>(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    return () => {
      cancelAnimationFrame(rafRef.current);
      audioCtxRef.current?.close();
    };
  }, []);

  const stop = () => {
    cancelAnimationFrame(rafRef.current);
    audioCtxRef.current?.close();
    audioCtxRef.current = null;
    setPlaying(false);
  };

  const play = () => {
    if (playing) {
      stop();
      return;
    }
    const ctx = new AudioContext();
    audioCtxRef.current = ctx;
    const master = ctx.createGain();
    master.gain.value = 0.22;
    master.connect(ctx.destination);

    const beatSec = 60 / bpm;
    const barSec = beatSec * 4;
    let bar = 0;
    const totalBars = Math.max(1, Math.round(durationSec / barSec));

    const scheduleBar = (when: number, root: number) => {
      [root, root * 1.25, root * 1.5].forEach((f, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = i === 0 ? 'sawtooth' : 'triangle';
        osc.frequency.value = f;
        gain.gain.setValueAtTime(0.0001, when);
        gain.gain.exponentialRampToValueAtTime(0.4 / (i + 1), when + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.0001, when + barSec * 0.95);
        osc.connect(gain).connect(master);
        osc.start(when);
        osc.stop(when + barSec);
      });
      for (let b = 0; b < 4; b++) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = b % 2 === 0 ? 60 : 45;
        gain.gain.setValueAtTime(0.9, when + b * beatSec);
        gain.gain.exponentialRampToValueAtTime(0.0001, when + b * beatSec + 0.25);
        osc.connect(gain).connect(master);
        osc.start(when + b * beatSec);
        osc.stop(when + b * beatSec + 0.3);
      }
    };

    const start = ctx.currentTime + 0.1;
    for (let i = 0; i < totalBars; i++) {
      scheduleBar(start + i * barSec, progression[i % progression.length] ?? 220);
    }

    const canvas = canvasRef.current;
    const cctx = canvas?.getContext('2d');
    const animate = () => {
      if (!canvas || !cctx) return;
      cctx.fillStyle = '#0b0e17';
      cctx.fillRect(0, 0, canvas.width, canvas.height);
      const elapsed = ctx.currentTime - start;
      const progress = Math.min(1, Math.max(0, elapsed / (totalBars * barSec)));
      for (let x = 0; x < canvas.width; x += 4) {
        const p = x / canvas.width;
        const env = p > progress ? 0.06 : 1;
        const h =
          (Math.abs(Math.sin(x * 0.03 + elapsed * 6)) * 0.6 +
            Math.abs(Math.sin(x * 0.011 - elapsed * 2)) * 0.4) *
          canvas.height *
          0.7 *
          env;
        cctx.fillStyle = p <= progress ? '#22d3ee' : '#1e2a3f';
        cctx.fillRect(x, (canvas.height - h) / 2, 2, h);
      }
      if (progress >= 1) {
        stop();
        return;
      }
      rafRef.current = requestAnimationFrame(animate);
    };
    animate();
    setPlaying(true);
  };

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
      <canvas
        ref={canvasRef}
        width={560}
        height={96}
        className="w-full rounded-lg"
      />
      <div className="mt-3 flex items-center gap-3">
        <button
          onClick={play}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-cyan-500 text-slate-950 transition hover:bg-cyan-400"
          aria-label={playing ? 'Stop' : 'Play'}
        >
          {playing ? '■' : '▶'}
        </button>
        <div className="text-xs text-slate-400">
          {bpm} BPM · {durationSec}s preview
        </div>
      </div>
    </div>
  );
}
