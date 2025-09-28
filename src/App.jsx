/**
 * App - Main application component
 * Orchestrates StoryList and StoryViewer components
 */
import { useState } from 'react';
import { StoryList } from './components/StoryList.jsx';
import { StoryViewer } from './components/StoryViewer.jsx';
import './App.css';

function App() {
  const [viewerState, setViewerState] = useState({
    isOpen: false,
    stories: [],
    initialIndex: 0
  });
  const [currentStoryId, setCurrentStoryId] = useState(null);

  // Handle story selection from list
  const handleStorySelect = (story, index, allStories) => {
    setViewerState({
      isOpen: true,
      stories: allStories,
      initialIndex: index
    });
    setCurrentStoryId(story.id);
  };

  // Handle story viewer close
  const handleViewerClose = () => {
    setViewerState(prev => ({
      ...prev,
      isOpen: false
    }));
    setCurrentStoryId(null);
  };

  // Handle story change within viewer
  const handleStoryChange = (story, index) => {
    setCurrentStoryId(story.id);
  };

  return (
    <div className="app">
      <header className="app__header">
        <div className="app__header-content">
          <h1 className="app__title">Stories</h1>
          <div className="app__subtitle">
            Tap on a story to view • Swipe or tap sides to navigate
          </div>
        </div>
      </header>

      <main className="app__main">
        <StoryList
          onStorySelect={handleStorySelect}
          currentStoryId={currentStoryId}
        />
      </main>

      <StoryViewer
        stories={viewerState.stories}
        initialIndex={viewerState.initialIndex}
        isOpen={viewerState.isOpen}
        onClose={handleViewerClose}
        onStoryChange={handleStoryChange}
      />
    </div>
  );
}

export default App;
