/**
 * MediaLoader service for prefetching and managing media resources
 * Uses AbortController for cancellable requests and Image.decode() for smooth loading
 */
import { STORY_CONFIG } from '../utils/config.js';

class MediaLoader {
  constructor() {
    this.cache = new Map();
    this.loadingPromises = new Map();
    this.abortControllers = new Map();
    this.activeLoads = 0;
  }

  /**
   * Preload an image with decode for smooth rendering
   * @param {string} src - Image source URL
   * @param {AbortSignal} signal - Abort signal for cancellation
   * @returns {Promise<HTMLImageElement>}
   */
  async preloadImage(src, signal) {
    // Check cache first
    if (this.cache.has(src)) {
      return this.cache.get(src);
    }

    // Check if already loading
    if (this.loadingPromises.has(src)) {
      return this.loadingPromises.get(src);
    }

    // Respect concurrency limits
    if (this.activeLoads >= STORY_CONFIG.concurrency.maxParallelLoads) {
      throw new Error('Maximum concurrent loads reached');
    }

    const loadPromise = this._loadImage(src, signal);
    this.loadingPromises.set(src, loadPromise);

    try {
      const img = await loadPromise;
      this.cache.set(src, img);
      return img;
    } catch (error) {
      if (error.name !== 'AbortError') {
        console.warn('Failed to preload image:', src, error);
      }
      throw error;
    } finally {
      this.loadingPromises.delete(src);
    }
  }

  /**
   * Internal image loading with decode
   * @private
   */
  async _loadImage(src, signal) {
    this.activeLoads++;
    
    try {
      const img = new Image();
      
      const loadPromise = new Promise((resolve, reject) => {
        img.onload = () => resolve(img);
        img.onerror = (e) => {
          console.error('Failed to load image:', src, e);
          reject(new Error(`Failed to load image: ${src}`));
        };
        
        if (signal) {
          signal.addEventListener('abort', () => {
            reject(new DOMException('Image load aborted', 'AbortError'));
          });
        }
      });

      img.src = src;
      await loadPromise;

      // Use decode() for smoother rendering
      if (img.decode) {
        await img.decode();
      }

      return img;
    } finally {
      this.activeLoads--;
    }
  }

  /**
   * Preload a video element
   * @param {string} src - Video source URL
   * @param {string} poster - Poster image URL
   * @param {AbortSignal} signal - Abort signal for cancellation
   * @returns {Promise<HTMLVideoElement>}
   */
  async preloadVideo(src, poster, signal) {
    if (this.cache.has(src)) {
      return this.cache.get(src);
    }

    if (this.loadingPromises.has(src)) {
      return this.loadingPromises.get(src);
    }

    const loadPromise = this._loadVideo(src, poster, signal);
    this.loadingPromises.set(src, loadPromise);

    try {
      const video = await loadPromise;
      this.cache.set(src, video);
      return video;
    } catch (error) {
      if (error.name !== 'AbortError') {
        console.warn('Failed to preload video:', src, error);
      }
      throw error;
    } finally {
      this.loadingPromises.delete(src);
    }
  }

  /**
   * Internal video loading
   * @private
   */
  async _loadVideo(src, poster, signal) {
    this.activeLoads++;

    try {
      const video = document.createElement('video');
      video.preload = 'metadata';
      video.muted = true; // Required for autoplay in many browsers
      video.playsInline = true; // Important for mobile
      
      if (poster) {
        video.poster = poster;
      }

      const loadPromise = new Promise((resolve, reject) => {
        video.onloadedmetadata = () => resolve(video);
        video.onerror = () => reject(new Error(`Failed to load video: ${src}`));
        
        if (signal) {
          signal.addEventListener('abort', () => {
            reject(new DOMException('Video load aborted', 'AbortError'));
          });
        }
      });

      video.src = src;
      await loadPromise;

      return video;
    } finally {
      this.activeLoads--;
    }
  }

  /**
   * Create an abort controller for a prefetch operation
   * @param {string} key - Unique key for the operation
   * @returns {AbortController}
   */
  createAbortController(key) {
    // Cancel existing controller if it exists
    if (this.abortControllers.has(key)) {
      this.abortControllers.get(key).abort();
    }

    const controller = new AbortController();
    this.abortControllers.set(key, controller);
    
    return controller;
  }

  /**
   * Cancel a prefetch operation
   * @param {string} key - Key of the operation to cancel
   */
  cancelPrefetch(key) {
    if (this.abortControllers.has(key)) {
      this.abortControllers.get(key).abort();
      this.abortControllers.delete(key);
    }
  }

  /**
   * Clear cache and cancel all operations
   */
  cleanup() {
    // Cancel all ongoing operations
    for (const controller of this.abortControllers.values()) {
      controller.abort();
    }
    
    this.cache.clear();
    this.loadingPromises.clear();
    this.abortControllers.clear();
    this.activeLoads = 0;
  }

  /**
   * Get cached media if available
   * @param {string} src - Media source URL
   * @returns {HTMLImageElement|HTMLVideoElement|null}
   */
  getCached(src) {
    return this.cache.get(src) || null;
  }
}

// Export singleton instance
export const mediaLoader = new MediaLoader();
