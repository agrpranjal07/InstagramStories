/**
 * usePrefetch hook - Manages intelligent prefetching of story media
 * Preloads next N stories based on configuration and cancels prefetch when user navigates away
 */
import { useEffect, useRef } from 'react';
import { mediaLoader } from '../services/mediaLoader.js';
import { STORY_CONFIG } from '../utils/config.js';

export function usePrefetch(stories, currentIndex) {
  const prefetchedIndices = useRef(new Set());
  const currentPrefetchKey = useRef(null);

  useEffect(() => {
    if (!stories || stories.length === 0 || currentIndex < 0) {
      return;
    }

    const prefetchKey = `prefetch-${currentIndex}`;
    currentPrefetchKey.current = prefetchKey;

    // Create abort controller for this prefetch operation
    const controller = mediaLoader.createAbortController(prefetchKey);

    // Determine which stories to prefetch
    const indicesToPrefetch = [];
    const lookahead = STORY_CONFIG.preload.lookahead;

    for (let i = 1; i <= lookahead; i++) {
      const nextIndex = currentIndex + i;
      if (nextIndex < stories.length && !prefetchedIndices.current.has(nextIndex)) {
        indicesToPrefetch.push(nextIndex);
      }
    }

    // Also prefetch the current story if not already cached
    if (!prefetchedIndices.current.has(currentIndex)) {
      indicesToPrefetch.unshift(currentIndex);
    }

    // Start prefetching
    const prefetchPromises = indicesToPrefetch.map(async (index) => {
      const story = stories[index];
      if (!story) return;

      try {
        if (story.type === 'image') {
          await mediaLoader.preloadImage(story.src, controller.signal);
        } else if (story.type === 'video') {
          await mediaLoader.preloadVideo(story.src, story.poster, controller.signal);
        }
        
        // Mark as prefetched on success
        prefetchedIndices.current.add(index);
      } catch (error) {
        if (error.name !== 'AbortError') {
          console.warn(`Failed to prefetch story ${story.id}:`, error);
        }
      }
    });

    // Handle prefetch strategy
    if (STORY_CONFIG.preload.strategy === 'idle') {
      // Use requestIdleCallback if available, otherwise setTimeout
      if (window.requestIdleCallback) {
        window.requestIdleCallback(() => {
          Promise.all(prefetchPromises);
        });
      } else {
        setTimeout(() => {
          Promise.all(prefetchPromises);
        }, 100);
      }
    } else {
      // Immediate prefetch
      Promise.all(prefetchPromises);
    }

    // Cleanup function
    return () => {
      if (currentPrefetchKey.current === prefetchKey) {
        mediaLoader.cancelPrefetch(prefetchKey);
      }
    };
  }, [stories, currentIndex]);

  // Cleanup prefetch cache when component unmounts or stories change
  useEffect(() => {
    return () => {
      prefetchedIndices.current.clear();
      if (currentPrefetchKey.current) {
        mediaLoader.cancelPrefetch(currentPrefetchKey.current);
      }
    };
  }, [stories]);

  return {
    // Utility function to check if a story is prefetched
    isPrefetched: (index) => prefetchedIndices.current.has(index),
    
    // Force prefetch of a specific story
    prefetchStory: async (index) => {
      if (!stories || !stories[index] || prefetchedIndices.current.has(index)) {
        return;
      }

      const story = stories[index];
      const controller = mediaLoader.createAbortController(`manual-${story.id}`);

      try {
        if (story.type === 'image') {
          await mediaLoader.preloadImage(story.src, controller.signal);
        } else if (story.type === 'video') {
          await mediaLoader.preloadVideo(story.src, story.poster, controller.signal);
        }
        
        prefetchedIndices.current.add(index);
      } catch (error) {
        if (error.name !== 'AbortError') {
          console.warn(`Failed to manually prefetch story ${story.id}:`, error);
        }
      }
    }
  };
}
