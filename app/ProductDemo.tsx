'use client';

import {useRef, useState} from 'react';
import {Play, X} from 'lucide-react';

const videoUrl = 'https://windw5nf4g1psowa.public.blob.vercel-storage.com/GoalBell-Official-Demo.mp4';
const poster = '/goalbell-demo.webp';

export function WatchDemo({preview = false}: {preview?: boolean}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const player = useRef<HTMLVideoElement>(null);
  const [failed, setFailed] = useState(false);

  function open() {
    const video = player.current!;
    setFailed(false);
    dialog.current!.showModal();
    video.muted = true;
    video.src = videoUrl;
    // A deliberate click starts the picture. Sound stays off until the viewer enables it.
    void video.play().catch(() => { /* Native playback controls remain available. */ });
  }

  async function close() {
    const box = dialog.current!;
    if (!box.open || box.classList.contains('leaving')) return;
    player.current!.pause();
    box.classList.add('leaving');
    await Promise.allSettled(box.getAnimations().map(a => a.finished));
    box.close();
    box.classList.remove('leaving');
    player.current!.removeAttribute('src');
    player.current!.load();
  }

  return <>
    <button type="button" onClick={open} aria-haspopup="dialog"
      className={preview ? 'demo-poster' : 'button demo-trigger'}
      aria-label={preview ? 'Play GoalBell demo, 2 minutes 8 seconds' : 'Watch Demo'}>
      {preview ? <>
        <img width="1920" height="1080" loading="lazy" src={poster} alt="" />
        <span className="demo-play"><Play size={23} fill="currentColor" /></span>
        <span className="demo-time">2:08</span>
      </> : <><Play size={17} fill="currentColor" />Watch Demo</>}
    </button>
    <dialog ref={dialog} className="demo-modal" aria-label="GoalBell product demo"
      onCancel={e => { e.preventDefault(); void close(); }}
      onClick={e => { if (e.target === e.currentTarget) void close(); }}>
      <div className="demo-bar">
        <strong>GoalBell <span> / Product demo</span></strong>
        <button type="button" onClick={close} aria-label="Close demo"><X /></button>
      </div>
      <video ref={player} crossOrigin="anonymous" controls playsInline preload="none" aria-label="GoalBell judge walkthrough"
        onError={() => setFailed(true)} />
      {failed && <p role="alert">Playback unavailable. <a href="https://github.com/sopskistar/GoalBell/releases/download/demo-walkthrough/GoalBell-Official-Demo.mp4">Download the original MP4</a></p>}
    </dialog>
  </>;
}
