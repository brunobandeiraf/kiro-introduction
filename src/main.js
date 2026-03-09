/**
 * Main Entry Point
 * Initializes and starts the Flappy Kiro game
 */

import { GameEngine } from './game-engine.js';
import { loadConfig } from './config.js';

/**
 * Initialize and start the game
 */
async function main() {
  try {
    console.log('Initializing Flappy Kiro...');
    
    // Load configuration
    const config = await loadConfig();
    
    // Create game engine
    const game = new GameEngine('game-canvas', config);
    
    // Initialize game (load assets)
    const initialized = await game.init();
    
    if (!initialized) {
      throw new Error('Game initialization failed');
    }
    
    // Start game loop
    game.start();
    
    console.log('Flappy Kiro started successfully!');
    
    // Expose game instance for debugging
    window.game = game;
    
  } catch (error) {
    console.error('Failed to start game:', error);
    
    // Display error message to user
    const canvas = document.getElementById('game-canvas');
    if (canvas) {
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '24px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('Failed to load game', canvas.width / 2, canvas.height / 2 - 20);
      ctx.fillText('Please refresh the page', canvas.width / 2, canvas.height / 2 + 20);
    }
  }
}

// Start game when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', main);
} else {
  main();
}
