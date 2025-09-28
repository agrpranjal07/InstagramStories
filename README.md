# Instagram Stories Clone

A complete mobile-first Instagram Stories feature built with React.js, featuring smooth transitions, auto-advance, manual navigation, and intelligent prefetching.

## Features

- 📱 **Mobile-optimized** - Designed specifically for mobile devices with touch controls
- 🔄 **Auto-advance** - Stories automatically progress after configurable durations
- 🎯 **Smart prefetching** - Intelligently preloads upcoming stories for smooth experience
- ⏯️ **Play/pause controls** - Long press to pause, tap sides to navigate
- 🎨 **Smooth transitions** - GPU-accelerated animations for 60fps performance
- 💾 **Persistent state** - Remembers which stories have been viewed
- ♿ **Accessible** - Full keyboard navigation and screen reader support
- 🎥 **Multi-media** - Supports images and videos (extensible architecture)

## Architecture

### Component Structure
```
src/
├── components/
│   ├── StoryList.jsx          # Horizontal scrollable story thumbnails
│   ├── StoryThumbnail.jsx     # Individual story preview with seen/unseen state
│   ├── StoryViewer.jsx        # Fullscreen story experience
│   ├── ProgressBar.jsx        # Smooth progress animation
│   ├── StoryControls.jsx      # Touch controls for navigation
│   └── slides/
│       ├── BaseSlide.jsx      # Abstract base for all media types
│       ├── ImageSlide.jsx     # Optimized image display
│       └── VideoSlide.jsx     # Video playback with autoplay
├── hooks/
│   ├── useStories.js          # Story state and timing management
│   └── usePrefetch.js         # Intelligent media prefetching
├── services/
│   └── mediaLoader.js         # Media loading with AbortController
├── utils/
│   └── config.js              # Centralized configuration
└── data/
    └── stories.json           # Story data source
```

### Key Technologies
- **React 18** with hooks and functional components
- **Performance**: GPU-accelerated transforms, `will-change`, prefetching
- **Mobile**: Touch events, safe areas, responsive design
- **Accessibility**: ARIA labels, keyboard navigation, high contrast mode

## Getting Started

### Prerequisites
- Node.js 16+
- npm or yarn

### Installation

1. **Clone and setup**
   ```bash
   cd InstagramStories
   npm install
   ```

2. **Start development server**
   ```bash
   npm run dev
   ```

3. **Open in browser**
   - Navigate to `http://localhost:5173`
   - Best experienced on mobile or with browser dev tools in mobile mode

### Building for production
```bash
npm run build
npm run preview
```

## Usage

### Basic Story Navigation
- **Tap left side** - Previous story
- **Tap right side** - Next story  
- **Long press** - Pause/resume playback
- **Keyboard**: Arrow keys, spacebar, escape

### Customizing Stories
Edit `src/data/stories.json` with your story data:

```json
[
  {
    "id": "unique-id",
    "type": "image",
    "src": "https://example.com/image.jpg",
    "poster": null,
    "duration": 5,
    "meta": { 
      "user": "username", 
      "ts": 1690000000 
    }
  }
]
```

### Configuration
Modify `src/utils/config.js` to adjust:
- Auto-advance timing
- Prefetch behavior
- Transition effects
- Touch interaction settings

## Performance Optimizations

- **Selective mounting** - Only current + adjacent slides mounted
- **Image.decode()** - Eliminates flash-of-blank for images
- **AbortController** - Cancels unused network requests
- **GPU acceleration** - Transform/opacity only animations
- **Touch optimization** - Proper touch targets and feedback

## Browser Support

- **Modern browsers** with ES2020+ support
- **Mobile Safari** 14+
- **Chrome Mobile** 90+
- **Firefox Mobile** 90+

## Development

### Project Structure
The codebase follows a modular architecture where each component has a single responsibility:

- **Hooks** manage state and side effects
- **Services** handle external dependencies  
- **Components** focus on rendering and user interaction
- **Utilities** provide shared configuration and helpers

### Adding New Story Types
To add support for new media types (GIFs, interactive elements):

1. Create new slide component extending `BaseSlide`
2. Add type handler in `StoryViewer.renderSlide()`
3. Update `mediaLoader` if needed
4. Add type to stories.json schema

### Performance Guidelines
- Use `will-change` sparingly and remove after animations
- Prefer `transform` and `opacity` for animations
- Test on actual mobile devices, not just desktop dev tools
- Monitor memory usage with large story sets

## Contributing

This project is designed to be extensible and maintainable. When contributing:

1. Follow the existing component patterns
2. Add proper TypeScript types if converting
3. Test on real mobile devices
4. Update documentation for new features

## License

MIT License - feel free to use this code in your projects!

---

Built with ❤️ for the mobile web
