/**
 * BaseSlide - Abstract base component for all story slide types
 * Defines common lifecycle methods and provides consistent interface
 */
import { useEffect, useRef } from 'react';
import './BaseSlide.css';

export function BaseSlide({ 
  story, 
  isActive = false, 
  isPreloading = false,
  onMount,
  onEnter, 
  onExit,
  onError,
  className = '',
  children 
}) {
  const slideRef = useRef(null);
  const prevActiveRef = useRef(isActive);

  // Call onMount when component mounts
  useEffect(() => {
    if (onMount) {
      onMount(story, slideRef.current);
    }
  }, [story, onMount]);

  // Handle active state changes
  useEffect(() => {
    const wasActive = prevActiveRef.current;
    const isNowActive = isActive;

    if (!wasActive && isNowActive) {
      // Becoming active
      if (onEnter) {
        onEnter(story, slideRef.current);
      }
    } else if (wasActive && !isNowActive) {
      // Becoming inactive
      if (onExit) {
        onExit(story, slideRef.current);
      }
    }

    prevActiveRef.current = isActive;
  }, [isActive, story, onEnter, onExit]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (prevActiveRef.current && onExit) {
        onExit(story, slideRef.current);
      }
    };
  }, [story, onExit]);

  const slideClassName = [
    'base-slide',
    isActive ? 'base-slide--active' : '',
    isPreloading ? 'base-slide--preloading' : '',
    className
  ].filter(Boolean).join(' ');

  return (
    <div 
      ref={slideRef}
      className={slideClassName}
      data-story-id={story?.id}
      data-story-type={story?.type}
    >
      {children}
    </div>
  );
}
