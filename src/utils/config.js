/**
 * Central configuration for Instagram Stories feature
 * All timing, prefetch policies, and behavior settings are managed here
 */
export const STORY_CONFIG = {
  // Default duration for stories without specified duration (in seconds)
  defaultDuration: 5,
  
  // Auto-advance to next story when current one completes
  autoAdvance: true,
  
  // Loop back to first story after reaching the end
  loop: false,
  
  // Prefetch settings for smooth story loading
  preload: {
    // Number of stories to preload ahead of current position
    lookahead: 2,
    
    // Prefetch strategy: 'idle' | 'immediate' | 'onHover'
    strategy: 'idle'
  },
  
  // Performance constraints
  concurrency: {
    // Maximum parallel media loads to prevent overwhelming network
    maxParallelLoads: 3
  },

  // Transition settings
  transitions: {
    // Duration of slide transitions in milliseconds
    slideDuration: 300,
    
    // Type of transition: 'fade' | 'slide'
    type: 'fade'
  },

  // Interaction settings
  interaction: {
    // Long press duration to pause story (in milliseconds)
    longPressDuration: 500,
    
    // Minimum tap time to register as intentional tap
    minTapDuration: 50
  }
};
