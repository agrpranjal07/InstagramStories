/**
 * ProgressBar component - Smooth progress animation for story duration
 * Controlled component that animates width from 0% to 100% over specified duration
 */
import { useEffect, useRef, useState } from 'react';
import './ProgressBar.css';

export function ProgressBar({ 
  duration = 5, 
  isPlaying = true, 
  resetKey = 0,
  startTime = null,
  pausedTime = 0,
  className = ''
}) {
  const [progress, setProgress] = useState(0);
  const animationRef = useRef(null);
  const startTimeRef = useRef(null);

  // Reset progress when resetKey changes
  useEffect(() => {
    setProgress(0);
    startTimeRef.current = null;
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
      animationRef.current = null;
    }
  }, [resetKey]);

  // Animation loop
  useEffect(() => {
    if (!isPlaying) {
      // Pause: cancel animation but keep current progress
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
        animationRef.current = null;
      }
      return;
    }

    const animate = () => {
      const now = performance.now();
      
      // Initialize start time
      if (startTimeRef.current === null) {
        if (startTime !== null) {
          // Resume from existing timer
          startTimeRef.current = startTime;
        } else {
          // Start fresh
          startTimeRef.current = now;
        }
      }

      // Calculate elapsed time
      let elapsed;
      if (startTime !== null && pausedTime > 0) {
        // Resuming from pause
        elapsed = now - startTime;
      } else {
        elapsed = now - startTimeRef.current;
      }

      const durationMs = duration * 1000;
      const newProgress = Math.min(elapsed / durationMs, 1);
      
      setProgress(newProgress);

      // Continue animation if not complete
      if (newProgress < 1) {
        animationRef.current = requestAnimationFrame(animate);
      } else {
        animationRef.current = null;
      }
    };

    // Start animation
    animationRef.current = requestAnimationFrame(animate);

    // Cleanup
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
        animationRef.current = null;
      }
    };
  }, [isPlaying, duration, startTime, pausedTime]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, []);

  return (
    <div className={`progress-bar ${className}`}>
      <div 
        className="progress-bar__fill"
        style={{
          transform: `scaleX(${progress})`,
          transformOrigin: 'left center'
        }}
      />
    </div>
  );
}
