/**
 * ImageSlide - Optimized        // Check if image is already cached
        const cached = mediaLoader.getCached(story.src);
        if (cached && mountedRef.current && !cancelled) {
          setImageElement(cached);
          setImageState('loaded');
          return;
        }

        // Use MediaLoader for consistent loading and caching
        const loadedImg = await mediaLoader.preloadImage(story.src);

        if (!cancelled && mountedRef.current) {
          setImageElement(loadedImg);
          setImageState('loaded');
        } preloading and smooth rendering.
 * - Uses Image.decode() to avoid flicker.
 * - Caches decoded images via mediaLoader.
 * - Cleans up properly when unmounted.
 * - Respects mountedRef to avoid memory leaks.
 */
import { useState, useEffect, useRef } from 'react';
import { BaseSlide } from './BaseSlide.jsx';
import { mediaLoader } from '../../services/mediaLoader.js';
import './ImageSlide.css';

export function ImageSlide({ story, isActive, isPreloading, onError }) {
  const [imageState, setImageState] = useState('loading'); // 'loading' | 'loaded' | 'error'
  const [imageElement, setImageElement] = useState(null);
  const mountedRef = useRef(true);

  // ---- Load Image on mount or src change ----
  useEffect(() => {
    if (!story?.src) {
      setImageState('error');
      return;
    }

    let cancelled = false;
    setImageState('loading');

    async function loadImage() {
      try {
        // 1) Check cache
        const cached = mediaLoader.getCached(story.src);
        if (cached && mountedRef.current && !cancelled) {
          setImageElement(cached);
          setImageState('loaded');
          return;
        }

        // 2) Use MediaLoader for consistent loading and caching
        const loadedImg = await mediaLoader.preloadImage(story.src);

        if (!cancelled && mountedRef.current) {
          setImageElement(loadedImg);
          setImageState('loaded');
        }
      } catch (error) {
        console.error('ImageSlide: Failed to load image for', story.id, error);
        if (!cancelled && mountedRef.current) {
          setImageState('error');
          onError?.(error, story);
        }
      }
    }

    loadImage();

    return () => {
      cancelled = true;
    };
  }, [story?.src, onError]);

  // ---- Track mounted state ----
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  // ---- Lifecycle handlers for BaseSlide ----
  const handleMount = () => {
    // Could preload animations or reset styles here
  };

  const handleEnter = (story, element) => {
    // React-friendly: let CSS transitions handle opacity
    if (element) {
      element.classList.add('image-slide--active');
    }
  };

  const handleExit = (story, element) => {
    if (element) {
      element.classList.remove('image-slide--active');
    }
  };

  // ---- Render ----
  const renderContent = () => {
    switch (imageState) {
      case 'loading':
        return (
          <div className="base-slide__loading">
            <div className="image-slide__spinner" />
            <span className="image-slide__loading-text">Loading...</span>
          </div>
        );

      case 'error':
        return (
          <div className="base-slide__error">
            <div className="base-slide__error-icon">📷</div>
            <div className="base-slide__error-message">
              Failed to load image
              <br />
              <small>{story?.src}</small>
            </div>
          </div>
        );

      case 'loaded':
        return (
          <img
            className="image-slide__img"
            src={imageElement?.src || story.src}
            alt={`Story by ${story.meta?.user || 'Unknown'}`}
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
      className="image-slide"
    >
      {renderContent()}
    </BaseSlide>
  );
}
