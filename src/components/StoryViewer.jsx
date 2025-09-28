/**
 * StoryViewer - Fullscreen story viewer with slide management and controls
 * Core component that orchestrates story playback, navigation, and media display
 */
import { useState, useEffect, useRef } from 'react';
import { useStories } from '../hooks/useStories.js';
import { usePrefetch } from '../hooks/usePrefetch.js';
import { ProgressBar } from './ProgressBar.jsx';
import { StoryControls } from './StoryControls.jsx';
import { ImageSlide } from './slides/ImageSlide.jsx';
import { VideoSlide } from './slides/VideoSlide.jsx';
import './StoryViewer.css';

export function StoryViewer({ 
  stories = [], 
  initialIndex = 0, 
  isOpen = false,
  onClose,
  onStoryChange,
  className = '' 
}) {
  const [mountedSlides, setMountedSlides] = useState(new Set());
  const viewerRef = useRef(null);

  // Story management
  const {
    currentIndex,
    isPlaying,
    resetKey,
    currentStory,
    goNext,
    goPrev,
    pause,
    resume,
    togglePlayback,
    hasNext,
    hasPrev,
    startTime,
    pausedTime,
    duration
  } = useStories(stories, initialIndex, onClose);

  // Prefetch management
  const { isPrefetched } = usePrefetch(stories, currentIndex);

  // Determine which slides to mount (current + adjacent for smooth transitions)
  useEffect(() => {
    if (!stories || stories.length === 0) return;

    const newMountedSlides = new Set();
    
    // Always mount current slide
    newMountedSlides.add(currentIndex);
    
    // Mount previous slide if exists
    if (currentIndex > 0) {
      newMountedSlides.add(currentIndex - 1);
    }
    
    // Mount next slide if exists
    if (currentIndex < stories.length - 1) {
      newMountedSlides.add(currentIndex + 1);
    }

    setMountedSlides(newMountedSlides);
  }, [currentIndex, stories]);

  // Handle story changes
  useEffect(() => {
    if (onStoryChange && currentStory) {
      onStoryChange(currentStory, currentIndex);
    }
  }, [currentStory, currentIndex, onStoryChange]);

  // Handle keyboard navigation
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      switch (e.key) {
        case 'ArrowLeft':
          e.preventDefault();
          goPrev();
          break;
        case 'ArrowRight':
          e.preventDefault();
          goNext();
          break;
        case ' ':
          e.preventDefault();
          togglePlayback();
          break;
        case 'Escape':
          e.preventDefault();
          if (onClose) onClose();
          break;
        default:
          break;
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, goPrev, goNext, togglePlayback, onClose]);

  // Handle close on background click
  const handleBackgroundClick = (e) => {
    if (e.target === viewerRef.current && onClose) {
      onClose();
    }
  };

  // Prevent body scroll when viewer is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = '';
      };
    }
  }, [isOpen]);

  // Handle video duration updates
  const handleVideoDuration = (videoDuration) => {
    // For videos, we might want to update the story duration
    // This is handled by the parent component or useStories hook
  };

  // Handle media errors
  const handleMediaError = (error, story) => {
    console.warn(`Media error for story ${story.id}:`, error);
    // Could implement retry logic or skip to next story
  };

  // Render slide based on story type
  const renderSlide = (story, index) => {
    const isActive = index === currentIndex;
    const isPreloading = !isActive && mountedSlides.has(index);

    const commonProps = {
      story,
      isActive,
      isPreloading,
      onError: handleMediaError
    };

    const slideKey = `${story.id}-${index}`;

    switch (story.type) {
      case 'image':
        return <ImageSlide key={slideKey} {...commonProps} />;
      
      case 'video':
        return (
          <VideoSlide 
            key={slideKey}
            {...commonProps} 
            onVideoDuration={handleVideoDuration}
          />
        );
      
      default:
        console.warn(`Unknown story type: ${story.type}`);
        return (
          <ImageSlide 
            {...commonProps}
            story={{
              ...story,
              type: 'image' // Fallback to image
            }}
          />
        );
    }
  };

  if (!isOpen || !stories || stories.length === 0) {
    return null;
  }

  return (
    <div 
      className={`story-viewer ${className}`}
      ref={viewerRef}
      onClick={handleBackgroundClick}
    >
      <div className="story-viewer__content">
        {/* Progress indicators */}
        <div className="story-viewer__progress">
          {stories.map((_, index) => (
            <div key={index} className="story-viewer__progress-item">
              <ProgressBar
                duration={index === currentIndex ? duration : 0}
                isPlaying={index === currentIndex ? isPlaying : false}
                resetKey={index === currentIndex ? resetKey : 0}
                startTime={index === currentIndex ? startTime : null}
                pausedTime={index === currentIndex ? pausedTime : 0}
                className={
                  index < currentIndex 
                    ? 'story-viewer__progress-bar--complete' 
                    : index === currentIndex 
                    ? 'story-viewer__progress-bar--current'
                    : 'story-viewer__progress-bar--pending'
                }
              />
            </div>
          ))}
        </div>

        {/* Close button */}
        <button 
          className="story-viewer__close"
          onClick={onClose}
          aria-label="Close story viewer"
        >
          ✕
        </button>

        {/* Story slides */}
        <div className="story-viewer__slides">
          {stories.map((story, index) => 
            mountedSlides.has(index) ? renderSlide(story, index) : null
          )}
        </div>

        {/* Story metadata */}
        {currentStory?.meta?.user && (
          <div className="story-viewer__meta">
            <div className="story-viewer__user">
              {currentStory.meta.user}
            </div>
            {currentStory.meta.ts && (
              <div className="story-viewer__timestamp">
                {new Date(currentStory.meta.ts * 1000).toLocaleTimeString()}
              </div>
            )}
          </div>
        )}

        {/* Touch/click controls */}
        <StoryControls
          onPrevious={hasPrev ? goPrev : null}
          onNext={hasNext ? goNext : onClose}
          onPause={pause}
          onResume={resume}
          onTogglePlayback={togglePlayback}
          isPlaying={isPlaying}
        />
      </div>
    </div>
  );
}
