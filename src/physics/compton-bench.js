/** State of the slowed conceptual playback, not a physical collision-time model. */
export function comptonPlaybackState(progressPercent) {
  if (typeof progressPercent !== 'number' || !Number.isFinite(progressPercent)) throw new TypeError('progressPercent must be finite');
  if (progressPercent < 0 || progressPercent > 100) throw new RangeError('progressPercent must be in [0,100]');
  const after = progressPercent >= 50;
  return {
    phase: progressPercent < 43 ? 'before' : after ? 'after' : 'collision',
    after,
    incomingFraction: Math.min(1, progressPercent / 43),
    outgoingFraction: after ? (progressPercent - 50) / 50 : 0,
  };
}
