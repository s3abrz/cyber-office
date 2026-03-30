import { useCallback, useRef } from 'react';
import { AgentStatus } from '../types';

export function useSoundEffects() {
  const audioContextRef = useRef<AudioContext | null>(null);
  const mutedRef = useRef(false);

  const getAudioContext = useCallback(() => {
    if (!audioContextRef.current) {
      audioContextRef.current = new AudioContext();
    }
    return audioContextRef.current;
  }, []);

  const playTone = useCallback((frequency: number, duration: number, type: OscillatorType = 'sine', volume: number = 0.1) => {
    if (mutedRef.current) return;

    try {
      const ctx = getAudioContext();
      const oscillator = ctx.createOscillator();
      const gainNode = ctx.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(ctx.destination);

      oscillator.type = type;
      oscillator.frequency.setValueAtTime(frequency, ctx.currentTime);

      gainNode.gain.setValueAtTime(volume, ctx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

      oscillator.start(ctx.currentTime);
      oscillator.stop(ctx.currentTime + duration);
    } catch (e) {
      console.warn('Audio not supported:', e);
    }
  }, [getAudioContext]);

  const playTyping = useCallback(() => {
    playTone(800 + Math.random() * 200, 0.05, 'square', 0.03);
  }, [playTone]);

  const playNotification = useCallback(() => {
    playTone(600, 0.1, 'sine', 0.1);
    setTimeout(() => playTone(800, 0.1, 'sine', 0.1), 100);
    setTimeout(() => playTone(1000, 0.15, 'sine', 0.1), 200);
  }, [playTone]);

  const playAgentSpawn = useCallback(() => {
    playTone(400, 0.1, 'sine', 0.08);
    setTimeout(() => playTone(600, 0.1, 'sine', 0.08), 80);
    setTimeout(() => playTone(800, 0.15, 'sine', 0.08), 160);
  }, [playTone]);

  const playAgentRemove = useCallback(() => {
    playTone(800, 0.1, 'sine', 0.08);
    setTimeout(() => playTone(600, 0.1, 'sine', 0.08), 100);
    setTimeout(() => playTone(400, 0.15, 'sine', 0.08), 200);
  }, [playTone]);

  const playClick = useCallback(() => {
    playTone(1000, 0.03, 'square', 0.05);
  }, [playTone]);

  const playStatusChange = useCallback((status: AgentStatus) => {
    switch (status) {
      case 'waiting':
        playNotification();
        break;
      case 'running':
        playTone(200, 0.1, 'sawtooth', 0.05);
        break;
      case 'idle':
        playTone(500, 0.08, 'sine', 0.05);
        break;
      default:
        playTone(600, 0.05, 'sine', 0.03);
    }
  }, [playTone, playNotification]);

  const setMuted = useCallback((muted: boolean) => {
    mutedRef.current = muted;
  }, []);

  return {
    playTyping,
    playNotification,
    playAgentSpawn,
    playAgentRemove,
    playClick,
    playStatusChange,
    setMuted,
  };
}
