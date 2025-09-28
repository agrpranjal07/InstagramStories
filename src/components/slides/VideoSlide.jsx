/**
 * VideoSlide - Optimized video playback with preloading and mobile support
 * Handles video lifecycle, autoplay, and proper cleanup for smooth performance
 */
import { useState, useEffect, useRef } from 'react';
import { BaseSlide } from './BaseSlide.jsx';
import { mediaLoader } from '../../services/mediaLoader.js';
import './VideoSlide.css';

export function VideoSlide({ story, isActive, isPreloading, onError, onVideoDuration }) {
  const [videoState, setVideoState] = useState('loading'); // 'loading' | 'loaded' | 'error'
  const [videoElement, setVideoElement] = useState(null);
  const videoRef = useRef(null);
  const mountedRef = useRef(true);

  // Load video when component mounts or story changes
  useEffect(() => {
    if (!story?.src) {
      setVideoState('error');
      return;
    }

    let cancelled = false;
    setVideoState('loading');

    const loadVideo = async () => {
      try {
        // Check if video is already cached
        const cached = mediaLoader.getCached(story.src);
        if (cached) {
          if (!cancelled && mountedRef.current) {
            setVideoElement(cached.cloneNode());
            setVideoState('loaded');
          }
          return;
        }

        // Load the video
        const video = await mediaLoader.preloadVideo(story.src, story.poster);
        
        if (!cancelled && mountedRef.current) {
          // Clone the video element to avoid conflicts
          const clonedVideo = video.cloneNode();
          clonedVideo.src = video.src;
          clonedVideo.poster = video.poster;
          
          setVideoElement(clonedVideo);
          setVideoState('loaded');
        }
      } catch (error) {
        if (!cancelled && mountedRef.current) {
          setVideoState('error');
          if (onError) {
            onError(error, story);
          }
        }
      }
    };

    loadVideo();

    return () => {
      cancelled = true;
    };
  }, [story?.src, story?.poster, onError, story]);

  // Setup video element when it's loaded
  useEffect(() => {
    if (videoElement && videoRef.current) {
      const video = videoRef.current;
      
      // Copy properties from loaded video
      video.src = videoElement.src;
      video.poster = videoElement.poster;
      video.muted = true;
      video.playsInline = true;
      video.preload = 'metadata';

      // Video event handlers
      const handleLoadedMetadata = () => {
        if (onVideoDuration && video.duration) {
          onVideoDuration(video.duration);
        }
      };

      const handleError = (e) => {
        setVideoState('error');
        if (onError) {
          onError(new Error('Video playback error'), story);
        }
      };

      video.addEventListener('loadedmetadata', handleLoadedMetadata);
      video.addEventListener('error', handleError);

      return () => {
        video.removeEventListener('loadedmetadata', handleLoadedMetadata);
        video.removeEventListener('error', handleError);
      };
    }
  }, [videoElement, onVideoDuration, onError, story]);

  // Handle play/pause based on active state
  useEffect(() => {
    if (videoRef.current && videoState === 'loaded') {
      const video = videoRef.current;
      
      if (isActive) {
        // Start playing when active
        video.currentTime = 0;
        video.play().catch(error => {
          console.warn('Video autoplay failed:', error);
        });
      } else {
        // Pause when inactive
        video.pause();
      }
    }
  }, [isActive, videoState]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      mountedRef.current = false;
      if (videoRef.current) {
        videoRef.current.pause();
      }
    };
  }, []);

  const handleMount = (story, element) => {
    // Video slide is now mounted
  };

  const handleEnter = (story, element) => {
    // Video is now active - start playback
    if (videoRef.current && videoState === 'loaded') {
      videoRef.current.currentTime = 0;
      videoRef.current.play().catch(error => {
        console.warn('Video play failed on enter:', error);
      });
    }
  };

  const handleExit = (story, element) => {
    // Video is no longer active - pause playback
    if (videoRef.current) {
      videoRef.current.pause();
    }
  };

  const renderContent = () => {
    switch (videoState) {
      case 'loading':
        return (
          <div className="base-slide__loading">
            <div className="video-slide__spinner" />
            {story.poster && (
              <img
                className="video-slide__poster"
                src={story.poster}
                alt="Video poster"
              />
            )}
          </div>
        );
      
      case 'error':
        return (
          <div className="base-slide__error">
            <div className="base-slide__error-icon">🎥</div>
            <div className="base-slide__error-message">
              Failed to load video
            </div>
          </div>
        );
      
      case 'loaded':
        return (
          <video
            ref={videoRef}
            className="video-slide__video"
            muted
            playsInline
            preload="metadata"
            poster={story.poster}
          />
        );
      
      default:
        return null;
    }
  };

  return (
    <BaseSlide
      story={story}
      isActive={isActive}
      isPreloading={isPreloading}
      onMount={handleMount}
      onEnter={handleEnter}
      onExit={handleExit}
      onError={onError}
      className="video-slide"
    >
      {renderContent()}
    </BaseSlide>
  );
}
