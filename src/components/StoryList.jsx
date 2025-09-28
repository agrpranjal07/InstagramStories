/**
 * StoryList - Horizontal scrollable list of story thumbnails
 * Fetches stories from JSON and manages seen state
 */
import { useState, useEffect, useRef } from 'react';
import { StoryThumbnail } from './StoryThumbnail.jsx';
import './StoryList.css';

export function StoryList({ onStorySelect, currentStoryId, className = '' }) {
  const [stories, setStories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [seenStories, setSeenStories] = useState(new Set());
  const scrollContainerRef = useRef(null);

  // Load stories from JSON
  useEffect(() => {
    const loadStories = async () => {
      try {
        setLoading(true);
        const response = await fetch('/stories.json');
        
        if (!response.ok) {
          throw new Error(`Failed to fetch stories: ${response.status}`);
        }
        
        const data = await response.json();
        setStories(data);
        
        // Load seen stories from localStorage
        const savedSeen = localStorage.getItem('instagram-stories-seen');
        if (savedSeen) {
          try {
            const seenIds = JSON.parse(savedSeen);
            setSeenStories(new Set(seenIds));
          } catch (e) {
            console.warn('Failed to parse seen stories from localStorage:', e);
          }
        }
      } catch (err) {
        console.error('Failed to load stories:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadStories();
  }, []);

  // Mark story as seen and save to localStorage
  const markAsSeen = (storyId) => {
    if (!seenStories.has(storyId)) {
      const newSeenStories = new Set([...seenStories, storyId]);
      setSeenStories(newSeenStories);
      
      // Save to localStorage
      try {
        localStorage.setItem('instagram-stories-seen', JSON.stringify([...newSeenStories]));
      } catch (e) {
        console.warn('Failed to save seen stories to localStorage:', e);
      }
    }
  };

  // Handle story selection
  const handleStoryClick = (story, index) => {
    markAsSeen(story.id);
    
    if (onStorySelect) {
      onStorySelect(story, index, stories);
    }
  };

  // Auto-scroll to active story
  useEffect(() => {
    if (currentStoryId && scrollContainerRef.current) {
      const activeIndex = stories.findIndex(story => story.id === currentStoryId);
      if (activeIndex >= 0) {
        const container = scrollContainerRef.current;
        const thumbnailWidth = 90; // Approximate thumbnail width
        const scrollPosition = activeIndex * thumbnailWidth - container.clientWidth / 2 + thumbnailWidth / 2;
        
        container.scrollTo({
          left: Math.max(0, scrollPosition),
          behavior: 'smooth'
        });
      }
    }
  }, [currentStoryId, stories]);

  // Mark current story as seen when it changes
  useEffect(() => {
    if (currentStoryId) {
      markAsSeen(currentStoryId);
    }
  }, [currentStoryId]);

  if (loading) {
    return (
      <div className={`story-list story-list--loading ${className}`}>
        <div className="story-list__loading">
          <div className="story-list__spinner" />
          <span>Loading stories...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`story-list story-list--error ${className}`}>
        <div className="story-list__error">
          <div className="story-list__error-icon">⚠️</div>
          <div className="story-list__error-message">
            Failed to load stories
            <br />
            <small>{error}</small>
          </div>
        </div>
      </div>
    );
  }

  if (stories.length === 0) {
    return (
      <div className={`story-list story-list--empty ${className}`}>
        <div className="story-list__empty">
          <div className="story-list__empty-icon">📚</div>
          <div className="story-list__empty-message">
            No stories available
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`story-list ${className}`}>
      <div 
        className="story-list__container"
        ref={scrollContainerRef}
      >
        {stories.map((story, index) => (
          <StoryThumbnail
            key={story.id}
            story={story}
            isActive={story.id === currentStoryId}
            isSeen={seenStories.has(story.id)}
            onClick={() => handleStoryClick(story, index)}
          />
        ))}
      </div>
    </div>
  );
}
