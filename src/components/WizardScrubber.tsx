export function WizardScrubber({ total, current }: { total: number; current: number }) {
  return (
    <div className="scrubber" aria-label={`Step ${current + 1} of ${total}`}>
      {Array.from({ length: total }).map((_, i) => (
        <i key={i} className={i < current ? 'done' : i === current ? 'current' : ''} />
      ))}
    </div>
  );
}
