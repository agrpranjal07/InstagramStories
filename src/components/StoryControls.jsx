/**
 * StoryControls - Touch/tap controls for story navigation
 * Provides left/right tap areas with long press support for pause/resume
 */
import { useRef, useCallback } from 'react';
import { STORY_CONFIG } from '../utils/config.js';
import './StoryControls.css';

export function StoryControls({ 
  onPrevious, 
  onNext, 
  onPause, 
  onResume, 
  onTogglePlayback,
  isPlaying = true,
  className = '' 
}) {
  const longPressTimerRef = useRef(null);
  const touchStartTimeRef = useRef(null);
  const isLongPressRef = useRef(false);

  const clearLongPressTimer = useCallback(() => {
    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
  }, []);

  const handleTouchStart = useCallback((e) => {
    // Note: Don't call preventDefault on touch events as they're passive by default
    // This prevents the "Unable to preventDefault" warning
    
    touchStartTimeRef.current = Date.now();
    isLongPressRef.current = false;

    // Start long press timer
    longPressTimerRef.current = setTimeout(() => {
      isLongPressRef.current = true;
      
      // Haptic feedback if available
      if (navigator.vibrate) {
        navigator.vibrate(50);
      }
      
      // Toggle playback on long press
      if (onTogglePlayback) {
        onTogglePlayback();
      }
    }, STORY_CONFIG.interaction.longPressDuration);
  }, [onTogglePlayback]);

  const handleTouchEnd = useCallback((e, action) => {
    clearLongPressTimer();
    
    const touchDuration = Date.now() - (touchStartTimeRef.current || 0);
    
    // Only trigger tap action if it wasn't a long press and meets minimum duration
    if (!isLongPressRef.current && 
        touchDuration >= STORY_CONFIG.interaction.minTapDuration &&
        touchDuration < STORY_CONFIG.interaction.longPressDuration) {
      
      if (action && typeof action === 'function') {
        action();
      }
    }
    
    isLongPressRef.current = false;
    touchStartTimeRef.current = null;
  }, [clearLongPressTimer]);

  const handleTouchCancel = useCallback(() => {
    clearLongPressTimer();
    isLongPressRef.current = false;
    touchStartTimeRef.current = null;
  }, [clearLongPressTimer]);

  // Mouse events for desktop testing
  const handleMouseDown = useCallback((e) => {
    handleTouchStart(e);
  }, [handleTouchStart]);

  const handleMouseUp = useCallback((e, action) => {
    handleTouchEnd(e, action);
  }, [handleTouchEnd]);

  const handleMouseLeave = useCallback(() => {
    handleTouchCancel();
  }, [handleTouchCancel]);

  // Prevent context menu on long press for desktop
  const handleContextMenu = useCallback((e) => {
    if (isLongPressRef.current) {
      e.preventDefault();
    }
  }, []);

  return (
    <div className={`story-controls ${className}`}>
      {/* Left tap area - Previous story */}
      <div
        className="story-controls__area story-controls__area--left"
        onTouchStart={handleTouchStart}
        onTouchEnd={(e) => handleTouchEnd(e, onPrevious)}
        onTouchCancel={handleTouchCancel}
        onMouseDown={handleMouseDown}
        onMouseUp={(e) => handleMouseUp(e, onPrevious)}
        onMouseLeave={handleMouseLeave}
        onContextMenu={handleContextMenu}
        aria-label="Previous story"
        role="button"
        tabIndex={0}
      >
        <div className="story-controls__indicator story-controls__indicator--left">
          ‹
        </div>
      </div>

      {/* Right tap area - Next story */}
      <div
        className="story-controls__area story-controls__area--right"
        onTouchStart={handleTouchStart}
        onTouchEnd={(e) => handleTouchEnd(e, onNext)}
        onTouchCancel={handleTouchCancel}
        onMouseDown={handleMouseDown}
        onMouseUp={(e) => handleMouseUp(e, onNext)}
        onMouseLeave={handleMouseLeave}
        onContextMenu={handleContextMenu}
        aria-label="Next story"
        role="button"
        tabIndex={0}
      >
        <div className="story-controls__indicator story-controls__indicator--right">
          ›
        </div>
      </div>

      {/* Play/pause indicator */}
      <div className={`story-controls__play-indicator ${!isPlaying ? 'story-controls__play-indicator--paused' : ''}`}>
        {!isPlaying && (
          <div className="story-controls__pause-icon">⏸</div>
        )}
      </div>
    </div>
  );
}
