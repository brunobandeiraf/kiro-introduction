/**
 * GameEngine Class
 * Main game controller with game loop, state management, and rendering
 */

import { Ghosty } from './ghosty.js';
import { PipeManager } from './pipe-manager.js';
import { CollisionDetector } from './collision-detector.js';
import { StateManager } from './state-manager.js';
import { ScoreManager } from './score-manager.js';
import { AudioManager } from './audio-manager.js';
import { InputHandler } from './input-handler.js';
import { EventBus } from './event-bus.js';
import { ParticleSystem } from './particle-system.js';
import { CameraShake } from './camera-shake.js';
import { ScreenFlash } from './screen-flash.js';
import { CloudSystem } from './cloud-system.js';
import { GravityGateManager } from './gravity-gate-manager.js';
import { ImpossibleMode } from './impossible-mode.js';
import { LaserSystem } from './laser-system.js';

const GameState = {
  MENU: 'menu',
  PLAYING: 'playing',
  PAUSED: 'paused',
  GAME_OVER: 'game_over',
};

export class GameEngine {
  constructor(canvasId, config) {
    // Canvas setup
    this.canvas = document.getElementById(canvasId);
    this.ctx = this.canvas.getContext('2d');
    this.config = config;
    
    // Set canvas dimensions
    this.canvas.width = config.canvas.width;
    this.canvas.height = config.canvas.height;
    
    // Optimize canvas
    this._optimizeCanvas();
    
    // Game loop state
    this.isRunning = false;
    this.lastTimestamp = 0;
    this.animationFrameId = null;
    
    // Create event bus first (dependency for other systems)
    this.eventBus = new EventBus();
    
    // Initialize systems
    this.stateManager = new StateManager(this.eventBus);
    this.scoreManager = new ScoreManager(this.eventBus);
    this.audioManager = new AudioManager(this.eventBus);
    this.inputHandler = new InputHandler(this.eventBus, this.canvas);
    this.pipeManager = new PipeManager(this.eventBus, config);
    this.particleSystem = new ParticleSystem();
    this.cameraShake = new CameraShake();
    this.screenFlash = new ScreenFlash();
    this.cloudSystem = new CloudSystem(config.canvas.width, config.canvas.height);
    this.gravityGateManager = new GravityGateManager(this.eventBus, config);
    this.impossibleMode = new ImpossibleMode(this.eventBus);
    this.laserSystem = new LaserSystem(this.eventBus);
    
    // Initialize entities
    this.ghosty = new Ghosty(
      config.ghosty.x,
      config.canvas.height / 2,
      config
    );
    
    // Setup event listeners
    this._setupEventListeners();
  }
  
  /**
   * Optimize canvas for performance
   */
  _optimizeCanvas() {
    this.ctx.imageSmoothingEnabled = false;
  }
  
  /**
   * Setup event listeners for game events
   */
  _setupEventListeners() {
    // Player input
    this.eventBus.on('player:jump', () => this._onPlayerJump());
    this.eventBus.on('player:shoot', () => this._onPlayerShoot());
    
    // State changes
    this.eventBus.on('state:changed', (data) => this._onStateChanged(data));
    
    // Score events
    this.eventBus.on('score:increased', (data) => this._onScoreIncreased(data));
    
    // Collision events
    this.eventBus.on('player:collision', (data) => this._onPlayerCollision(data));
    
    // Impossible mode events
    this.eventBus.on('impossible-mode:activated', () => this._onImpossibleModeActivated());
    this.eventBus.on('impossible-mode:deactivated', () => this._onImpossibleModeDeactivated());
    
    // Laser events
    this.eventBus.on('laser:fired', (data) => this._onLaserFired(data));
  }
  
  /**
   * Initialize game (load assets, etc.)
   */
  async init() {
    try {
      // Load assets
      await Promise.all([
        this.ghosty.loadSprite('assets/ghosty.png'),
        this.audioManager.loadSounds(),
      ]);
      
      console.log('Game initialized successfully');
      return true;
    } catch (error) {
      console.error('Failed to initialize game:', error);
      return false;
    }
  }
  
  /**
   * Start game loop
   */
  start() {
    if (this.isRunning) return;
    
    this.isRunning = true;
    this.lastTimestamp = performance.now();
    this.animationFrameId = requestAnimationFrame((t) => this.gameLoop(t));
  }
  
  /**
   * Stop game loop
   */
  stop() {
    this.isRunning = false;
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
  }
  
  /**
   * Main game loop
   */
  gameLoop(timestamp) {
    if (!this.isRunning) return;
    
    // Calculate delta time
    const deltaTime = timestamp - this.lastTimestamp;
    this.lastTimestamp = timestamp;
    
    // Update and render
    this.update(deltaTime);
    this.render();
    
    // Schedule next frame
    this.animationFrameId = requestAnimationFrame((t) => this.gameLoop(t));
  }
  
  /**
   * Update game state
   */
  update(deltaTime) {
    const state = this.stateManager.getState();
    const metadata = this.stateManager.getMetadata();
    
    // Update Ghosty with impossible mode state
    this.ghosty.update(deltaTime, state, this.impossibleMode.isActive());
    
    // Always update clouds (even in menu)
    this.cloudSystem.update(deltaTime);
    
    // Update impossible mode timer
    this.impossibleMode.update(deltaTime);
    
    // Update laser system
    this.laserSystem.update(deltaTime);
    
    // Update physics and game logic only in playing state
    if (metadata.updatesPhysics) {
      this._updatePlaying(deltaTime);
    }
    
    // Always update visual effects
    this.particleSystem.update(deltaTime);
    this.cameraShake.update(deltaTime);
    this.screenFlash.update(deltaTime);
  }

  /**
   * Update playing state
   */
  _updatePlaying(deltaTime) {
    // Update pipes
    this.pipeManager.update(deltaTime);
    
    // Update gravity gates
    this.gravityGateManager.update(deltaTime);
    
    // Check gravity gate activation
    this.gravityGateManager.checkActivation(this.ghosty);
    
    // Check boundary collisions first (cheapest)
    if (this._checkBoundaryCollision()) {
      this._handleCollision('boundary');
      return;
    }
    
    // Check pipe collisions
    if (this.pipeManager.checkCollision(this.ghosty)) {
      this._handleCollision('pipe');
      return;
    }
    
    // Check score
    this.pipeManager.checkScore(this.ghosty);
  }
  
  /**
   * Check boundary collisions
   */
  _checkBoundaryCollision() {
    const circle = this.ghosty.getCollisionCircle();
    return CollisionDetector.checkCircleBoundaryCollision(
      circle,
      this.config.canvas.width,
      this.config.canvas.height
    );
  }
  
  /**
   * Handle collision
   */
  _handleCollision(type) {
    const center = this.ghosty.getCollisionCircle();
    
    this.eventBus.emit('player:collision', {
      x: center.x,
      y: center.y,
      type,
    });
  }
  
  /**
   * Render game
   */
  render() {
    // Clear canvas
    this.ctx.fillStyle = this.config.colors?.background || '#87CEEB';
    this.ctx.fillRect(0, 0, this.config.canvas.width, this.config.canvas.height);
    
    // Apply camera shake
    this.ctx.save();
    this.cameraShake.apply(this.ctx);
    
    // Render game objects in order (back to front)
    this.cloudSystem.render(this.ctx);  // Clouds behind everything
    this.gravityGateManager.render(this.ctx);  // Gates behind pipes
    this.pipeManager.render(this.ctx);
    this.laserSystem.render(this.ctx);  // Lasers in front of pipes
    this.particleSystem.render(this.ctx);
    this.ghosty.render(this.ctx);
    
    this.ctx.restore();
    
    // Render UI (not affected by camera shake)
    this._renderUI();
    
    // Render impossible mode timer
    this.impossibleMode.renderTimer(this.ctx);
    
    // Render laser timer
    this.laserSystem.renderTimer(this.ctx, this.config.canvas.height);
    
    // Render screen effects
    this.screenFlash.render(this.ctx);
  }
  
  /**
   * Render UI based on state
   */
  _renderUI() {
    const state = this.stateManager.getState();
    
    switch (state) {
      case GameState.MENU:
        this._renderMainMenu();
        break;
      case GameState.PLAYING:
        this._renderScore();
        break;
      case GameState.GAME_OVER:
        this._renderGameOver();
        break;
    }
  }
  
  /**
   * Render main menu
   */
  _renderMainMenu() {
    const ctx = this.ctx;
    const centerX = this.config.canvas.width / 2;
    
    // Title
    this._drawText(ctx, 'FLAPPY KIRO', centerX, 150, 48);
    
    // Instructions
    this._drawText(ctx, 'Click to Start', centerX, 380, 24);
    
    // High score
    const stats = this.scoreManager.getStats();
    this._drawText(
      ctx,
      `High Score: ${stats.high}`,
      centerX,
      480,
      18,
      '#FFD700'
    );
  }
  
  /**
   * Render current score
   */
  _renderScore() {
    const ctx = this.ctx;
    const stats = this.scoreManager.getStats();
    
    ctx.save();
    ctx.font = 'bold 36px monospace';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    
    // Shadow
    ctx.fillStyle = '#000000';
    ctx.fillText(`${stats.current}`, 42, 42);
    
    // Main text
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(`${stats.current}`, 40, 40);
    
    ctx.restore();
  }
  
  /**
   * Render game over screen
   */
  _renderGameOver() {
    const ctx = this.ctx;
    const centerX = this.config.canvas.width / 2;
    const stats = this.scoreManager.getStats();
    const isNewHigh = stats.current === stats.high && stats.current > 0;
    
    // Title
    this._drawText(ctx, 'GAME OVER', centerX, 180, 48);
    
    if (isNewHigh) {
      // New high score celebration
      this._drawText(ctx, 'NEW HIGH SCORE!', centerX, 250, 28, '#FFD700');
      this._drawText(ctx, `${stats.current}`, centerX, 310, 48, '#FFD700');
    } else {
      // Regular score display
      this._drawText(ctx, `Final Score: ${stats.current}`, centerX, 280, 36);
      this._drawText(ctx, `High Score: ${stats.high}`, centerX, 340, 24, '#FFD700');
    }
    
    // Restart instruction
    this._drawText(ctx, 'Click to Restart', centerX, 420, 24);
  }
  
  /**
   * Draw text with shadow
   */
  _drawText(ctx, text, x, y, size, color = '#FFFFFF') {
    ctx.save();
    ctx.font = `${size}px monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    
    // Shadow
    ctx.fillStyle = '#000000';
    ctx.fillText(text, x + 2, y + 2);
    
    // Main text
    ctx.fillStyle = color;
    ctx.fillText(text, x, y);
    
    ctx.restore();
  }
  
  /**
   * Event handler: Player jump
   */
  _onPlayerJump() {
    const state = this.stateManager.getState();
    
    if (state === GameState.MENU) {
      this.stateManager.setState(GameState.PLAYING);
      this.resetGame();
    } else if (state === GameState.PLAYING) {
      this.ghosty.jump();
      
      // Emit particles
      this.particleSystem.emit(
        this.ghosty.getCenterX(),
        this.ghosty.y + this.ghosty.height,
        5,
        {
          color: '#FFFFFF',
          lifetime: 300,
          speedMin: 1,
          speedMax: 3,
          angleMin: Math.PI * 0.3,
          angleMax: Math.PI * 0.7,
        }
      );
    } else if (state === GameState.GAME_OVER) {
      this.stateManager.setState(GameState.PLAYING);
      this.resetGame();
    }
  }
  
  /**
   * Event handler: State changed
   */
  _onStateChanged(data) {
    console.log(`State transition: ${data.from} -> ${data.to}`);
  }
  
  /**
   * Event handler: Score increased
   */
  _onScoreIncreased(data) {
    // Emit celebration particles
    this.particleSystem.emit(
      this.ghosty.getCenterX(),
      this.ghosty.y,
      10,
      {
        color: '#00FF00',
        lifetime: 600,
        speedMin: 1,
        speedMax: 4,
        angleMin: -Math.PI / 2 - 0.5,
        angleMax: -Math.PI / 2 + 0.5,
      }
    );
    
    // Brief flash
    this.screenFlash.flash(100, '#FFFFFF', 0.2);
  }
  
  /**
   * Event handler: Player collision
   */
  _onPlayerCollision(data) {
    // Explosion particles
    this.particleSystem.emit(
      data.x,
      data.y,
      20,
      {
        color: '#FFD700',
        lifetime: 800,
        speedMin: 2,
        speedMax: 6,
        angleMin: 0,
        angleMax: Math.PI * 2,
      }
    );
    
    // Screen shake
    this.cameraShake.shake(8, 250);
    
    // Red flash
    this.screenFlash.flash(200, '#FF0000', 0.5);
    
    // Transition to game over after delay
    setTimeout(() => {
      this.scoreManager.endGame();
      this.stateManager.setState(GameState.GAME_OVER);
    }, 300);
  }
  
  /**
   * Event handler: Impossible mode activated
   */
  _onImpossibleModeActivated() {
    // Purple flash
    this.screenFlash.flash(300, '#FF00FF', 0.4);
    
    // Emit purple particles
    this.particleSystem.emit(
      this.ghosty.getCenterX(),
      this.ghosty.getCenterY(),
      30,
      {
        color: '#FF00FF',
        lifetime: 1000,
        speedMin: 2,
        speedMax: 8,
        angleMin: 0,
        angleMax: Math.PI * 2,
      }
    );
    
    // Reverse Ghosty's gravity
    this.ghosty.setGravityReversed(true);
  }
  
  /**
   * Event handler: Impossible mode deactivated
   */
  _onImpossibleModeDeactivated() {
    // White flash
    this.screenFlash.flash(200, '#FFFFFF', 0.3);
    
    // Restore normal gravity
    this.ghosty.setGravityReversed(false);
  }
  
  /**
   * Event handler: Player shoot
   */
  _onPlayerShoot() {
    const state = this.stateManager.getState();
    
    if (state === GameState.PLAYING) {
      const centerX = this.ghosty.getCenterX();
      const centerY = this.ghosty.getCenterY();
      
      // Shoot laser to the right
      this.laserSystem.shoot(centerX, centerY, 0);
    }
  }
  
  /**
   * Event handler: Laser fired
   */
  _onLaserFired(data) {
    // Screen flash
    this.screenFlash.flash(100, '#FF00FF', 0.3);
    
    // Emit particles at firing point
    this.particleSystem.emit(
      data.x,
      data.y,
      15,
      {
        color: '#FF00FF',
        lifetime: 400,
        speedMin: 1,
        speedMax: 4,
        angleMin: -0.3,
        angleMax: 0.3,
      }
    );
    
    // Check which pipes the laser hits and create holes
    const beam = data.beam;
    for (const pipe of this.pipeManager.activePipes) {
      const topRect = pipe.getTopPipeRect();
      const bottomRect = pipe.getBottomPipeRect();
      
      if (beam.intersectsRect(topRect) || beam.intersectsRect(bottomRect)) {
        // Calculate intersection point (approximate center of pipe)
        const holeX = pipe.x + pipe.width / 2;
        const holeY = beam.y;
        
        pipe.addHole(holeX, holeY, this.laserSystem.holeRadius);
        
        // Emit explosion particles at hole
        this.particleSystem.emit(
          holeX,
          holeY,
          25,
          {
            color: '#FFD700',
            lifetime: 600,
            speedMin: 2,
            speedMax: 6,
            angleMin: 0,
            angleMax: Math.PI * 2,
          }
        );
      }
    }
  }
  
  /**
   * Reset game to initial state
   */
  resetGame() {
    // Reset score
    this.scoreManager.reset();
    
    // Reset Ghosty
    this.ghosty.reset(
      this.config.ghosty.x,
      this.config.canvas.height / 2
    );
    
    // Reset pipes
    this.pipeManager.reset();
    
    // Reset clouds
    this.cloudSystem.reset();
    
    // Reset gravity gates
    this.gravityGateManager.reset();
    
    // Reset impossible mode
    this.impossibleMode.reset();
    
    // Reset laser system
    this.laserSystem.reset();
    
    // Clear visual effects
    this.particleSystem.clear();
    this.cameraShake.reset();
  }
  
  /**
   * Cleanup and destroy
   */
  destroy() {
    this.stop();
    this.inputHandler.destroy();
    this.eventBus.removeAllListeners();
  }
}
