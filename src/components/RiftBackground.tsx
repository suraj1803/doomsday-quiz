interface RiftBackgroundProps {
  mode: 'landing' | 'quiz' | 'results';
}

const EMBERS = [
  { left: '8%', duration: '11s', delay: '0s', size: 3 },
  { left: '18%', duration: '14s', delay: '2.5s', size: 2 },
  { left: '31%', duration: '10s', delay: '1.2s', size: 3 },
  { left: '46%', duration: '15s', delay: '4s', size: 2 },
  { left: '62%', duration: '12s', delay: '0.8s', size: 4 },
  { left: '74%', duration: '13s', delay: '3.1s', size: 2 },
  { left: '86%', duration: '9.5s', delay: '1.8s', size: 3 },
  { left: '93%', duration: '16s', delay: '5s', size: 2 },
];

export function RiftBackground({ mode }: RiftBackgroundProps) {
  const wallpaperClass =
    mode === 'quiz'
      ? 'rift-wallpaper rift-wallpaper--doom-closeup'
      : 'rift-wallpaper rift-wallpaper--hero';

  return (
    <div className="rift-backdrop" aria-hidden="true">
      <div className={wallpaperClass} />
      <div className="rift-vignette" />
      <div className="rift-embers">
        {EMBERS.map((ember, idx) => (
          <span
            key={idx}
            className="ember"
            style={{
              left: ember.left,
              width: `${ember.size}px`,
              height: `${ember.size}px`,
              animationDuration: ember.duration,
              animationDelay: ember.delay,
            }}
          />
        ))}
      </div>
    </div>
  );
}
