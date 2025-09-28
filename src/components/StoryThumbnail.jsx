/**
 * StoryThumbnail - Circular preview for story in horizontal list
 * Shows seen/unseen state and handles thumbnail loading
 */
import { useState, useEffect } from 'react';
import './StoryThumbnail.css';

export function StoryThumbnail({ 
  story, 
  isActive = false,
  isSeen = false,
  onClick,
  className = '' 
}) {
  const [thumbnailLoaded, setThumbnailLoaded] = useState(false);
  const [thumbnailError, setThumbnailError] = useState(false);

  // Get thumbnail source - use poster for videos, src for images
  const thumbnailSrc = story.type === 'video' && story.poster ? story.poster : story.src;

  useEffect(() => {
    if (!thumbnailSrc) {
      setThumbnailError(true);
      return;
    }

    // Preload thumbnail
    const img = new Image();
    img.onload = () => setThumbnailLoaded(true);
    img.onerror = () => setThumbnailError(true);
    img.src = thumbnailSrc;
  }, [thumbnailSrc]);

  const handleClick = () => {
    if (onClick) {
      onClick(story);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleClick();
    }
  };

  const thumbnailClassName = [
    'story-thumbnail',
    isActive ? 'story-thumbnail--active' : '',
    isSeen ? 'story-thumbnail--seen' : 'story-thumbnail--unseen',
    className
  ].filter(Boolean).join(' ');

  return (
    <div 
      className={thumbnailClassName}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      role="button"
      tabIndex={0}
      aria-label={`Story by ${story.meta?.user || 'Unknown user'}`}
    >
      <div className="story-thumbnail__ring">
        <div className="story-thumbnail__image-container">
          {thumbnailError ? (
            <div className="story-thumbnail__placeholder">
              <span className="story-thumbnail__placeholder-icon">
                {story.type === 'video' ? '🎥' : '📷'}
              </span>
            </div>
          ) : (
            <img
              className={`story-thumbnail__image ${thumbnailLoaded ? 'story-thumbnail__image--loaded' : ''}`}
              src={thumbnailSrc}
              alt={`Thumbnail for story by ${story.meta?.user || 'Unknown'}`}
              style={{ opacity: thumbnailLoaded ? 1 : 0 }}
            />
          )}
          
          {!thumbnailLoaded && !thumbnailError && (
            <div className="story-thumbnail__loading">
              <div className="story-thumbnail__spinner" />
            </div>
          )}
        </div>
      </div>
      
      {story.meta?.user && (
        <div className="story-thumbnail__username">
          {story.meta.user}
        </div>
      )}
    </div>
  );
}
