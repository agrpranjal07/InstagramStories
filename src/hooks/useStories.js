/**
 * useStories hook - Core state management for story viewing
 * Handles index navigation, precise timing with pause/resume, and auto-advance logic
 */
import { useState, useEffect, useRef, useCallback } from 'react';
import { STORY_CONFIG } from '../utils/config.js';

export function useStories(stories, initialIndex = 0, onComplete) {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [isPlaying, setIsPlaying] = useState(true);
  const [resetKey, setResetKey] = useState(0);

  // Timer management using performance.now for precision
  const timerRef = useRef(null);
  const startTimeRef = useRef(null);
  const pausedTimeRef = useRef(0);
  const currentDurationRef = useRef(0);

  // Get current story and its duration
  const currentStory = stories?.[currentIndex];
  const currentDuration = currentStory?.duration || STORY_CONFIG.defaultDuration;

  // Update duration ref when story changes
  useEffect(() => {
    currentDurationRef.current = currentDuration;
  }, [currentDuration]);

  // Clear timer utility
  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  // Start or resume timer
  const startTimer = useCallback(() => {
    if (!STORY_CONFIG.autoAdvance || !isPlaying) return;

    clearTimer();
    
    const now = performance.now();
    const duration = currentDurationRef.current * 1000; // Convert to milliseconds
    
    // Calculate remaining time
    let remainingTime;
    if (startTimeRef.current === null) {
      // Starting fresh
      startTimeRef.current = now;
      remainingTime = duration;
      pausedTimeRef.current = 0;
    } else {
      // Resuming from pause
      const elapsedBeforePause = pausedTimeRef.current;
      remainingTime = duration - elapsedBeforePause;
      startTimeRef.current = now - elapsedBeforePause;
    }

    if (remainingTime <= 0) {
      // Story should have already completed
      goNext();
      return;
    }

    timerRef.current = setTimeout(() => {
      goNext();
    }, remainingTime);
  }, [isPlaying]);

  // Pause timer
  const pauseTimer = useCallback(() => {
    if (timerRef.current && startTimeRef.current !== null) {
      clearTimer();
      const now = performance.now();
      pausedTimeRef.current = now - startTimeRef.current;
    }
  }, [clearTimer]);

  // Reset timer for new story
  const resetTimer = useCallback(() => {
    clearTimer();
    startTimeRef.current = null;
    pausedTimeRef.current = 0;
    setResetKey(prev => prev + 1);
  }, [clearTimer]);

  // Navigation functions
  const goNext = useCallback(() => {
    if (!stories || stories.length === 0) return;

    const nextIndex = currentIndex + 1;
    
    if (nextIndex >= stories.length) {
      if (STORY_CONFIG.loop) {
        setCurrentIndex(0);
        resetTimer();
      } else {
        // End of stories
        setIsPlaying(false);
        if (onComplete) {
          onComplete();
        }
        return;
      }
    } else {
      setCurrentIndex(nextIndex);
      resetTimer();
    }
  }, [currentIndex, stories, resetTimer, onComplete]);

  const goPrev = useCallback(() => {
    if (!stories || stories.length === 0) return;

    const prevIndex = currentIndex - 1;
    
    if (prevIndex < 0) {
      if (STORY_CONFIG.loop) {
        setCurrentIndex(stories.length - 1);
        resetTimer();
      } else {
        // Stay at first story
        resetTimer();
      }
    } else {
      setCurrentIndex(prevIndex);
      resetTimer();
    }
  }, [currentIndex, stories, resetTimer]);

  const goToIndex = useCallback((index) => {
    if (!stories || index < 0 || index >= stories.length) return;
    
    setCurrentIndex(index);
    resetTimer();
  }, [stories, resetTimer]);

  // Playback control
  const pause = useCallback(() => {
    setIsPlaying(false);
    pauseTimer();
  }, [pauseTimer]);

  const resume = useCallback(() => {
    setIsPlaying(true);
  }, []);

  const togglePlayback = useCallback(() => {
    if (isPlaying) {
      pause();
    } else {
      resume();
    }
  }, [isPlaying, pause, resume]);

  // Start/restart timer when playing state changes or story changes
  useEffect(() => {
    if (isPlaying && stories && stories.length > 0) {
      startTimer();
    } else {
      pauseTimer();
    }

    return () => {
      clearTimer();
    };
  }, [isPlaying, currentIndex, stories, startTimer, pauseTimer, clearTimer]);

  // Reset when stories change
  useEffect(() => {
    setCurrentIndex(Math.min(initialIndex, (stories?.length || 1) - 1));
    resetTimer();
  }, [stories, initialIndex, resetTimer]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      clearTimer();
    };
  }, [clearTimer]);

  return {
    // Current state
    currentIndex,
    isPlaying,
    resetKey,
    currentStory,
    
    // Navigation
    goNext,
    goPrev,
    goToIndex,
    
    // Playback control
    pause,
    resume,
    togglePlayback,
    
    // Utility
    hasNext: currentIndex < (stories?.length || 0) - 1,
    hasPrev: currentIndex > 0,
    progress: stories ? (currentIndex + 1) / stories.length : 0,
    
    // Timer info for progress bar
    startTime: startTimeRef.current,
    pausedTime: pausedTimeRef.current,
    duration: currentDuration
  };
}
