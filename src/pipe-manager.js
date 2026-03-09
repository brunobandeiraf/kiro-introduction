/**
 * PipeManager Class
 * Manages pipe spawning, pooling, collision detection, and scoring
 */

import { Pipe } from './pipe.js';
import { CollisionDetector } from './collision-detector.js';

export class PipeManager {
  constructor(eventBus, config) {
    this.eventBus = eventBus;
    this.config = config;
    
    // Active pipes on screen
    this.activePipes = [];
    
    // Object pool for memory efficiency
    this.pipePool = [];
    this.poolSize = config.pipes.poolSize || 10;
    
    // Spawn timing
    this.timeSinceLastPipe = 0;
    this.spawnInterval = this._calculateSpawnInterval();
    
    // Initialize pool
    this._initPool();
  }
  
  /**
   * Initialize pipe object pool
   */
  _initPool() {
    for (let i = 0; i < this.poolSize; i++) {
      this.pipePool.push(new Pipe(0, 0, 0, this.config));
    }
  }
  
  /**
   * Calculate spawn interval based on spacing and speed
   */
  _calculateSpawnInterval() {
    // spacing (px) / speed (px/s) = time (s)
    const timeInSeconds = this.config.pipes.spacing / this.config.pipes.speed;
    return timeInSeconds * 1000; // Convert to milliseconds
  }
  
  /**
   * Get pipe from pool or create new one
   */
  _getPipeFromPool() {
    if (this.pipePool.length > 0) {
      return this.pipePool.pop();
    }
    
    // Fallback: create new pipe if pool exhausted
    console.warn('Pipe pool exhausted, creating new pipe');
    return new Pipe(0, 0, 0, this.config);
  }
  
  /**
   * Return pipe to pool
   */
  _returnPipeToPool(pipe) {
    if (this.pipePool.length < this.poolSize) {
      this.pipePool.push(pipe);
    }
  }
  
  /**
   * Calculate random gap position within valid range
   */
  _calculateGapPosition() {
    const minY = this.config.pipes.gapSize / 2 + this.config.pipes.minHeight;
    const maxY = this.config.canvas.height - 
                 this.config.pipes.gapSize / 2 - 
                 this.config.pipes.minHeight;
    
    return minY + Math.random() * (maxY - minY);
  }
  
  /**
   * Spawn new pipe
   */
  _spawnPipe() {
    const pipe = this._getPipeFromPool();
    const gapY = this._calculateGapPosition();
    
    pipe.reset(
      this.config.canvas.width,
      gapY,
      this.config.pipes.gapSize
    );
    
    this.activePipes.push(pipe);
    
    this.eventBus.emit('pipe:spawned', pipe);
  }
  
  /**
   * Update all active pipes
   */
  update(deltaTime) {
    // Spawn new pipes
    this.timeSinceLastPipe += deltaTime;
    
    if (this.timeSinceLastPipe >= this.spawnInterval) {
      this._spawnPipe();
      this.timeSinceLastPipe = 0;
    }
    
    // Update active pipes
    for (let i = this.activePipes.length - 1; i >= 0; i--) {
      const pipe = this.activePipes[i];
      pipe.update(deltaTime);
      
      // Remove off-screen pipes
      if (pipe.isOffScreen()) {
        this.activePipes.splice(i, 1);
        this._returnPipeToPool(pipe);
        this.eventBus.emit('pipe:removed', pipe);
      }
    }
  }
  
  /**
   * Check collision with Ghosty using spatial culling
   */
  checkCollision(ghosty) {
    const ghostyRight = ghosty.x + ghosty.width;
    const cullDistance = 50;
    
    for (const pipe of this.activePipes) {
      // Skip pipes that are too far left
      if (pipe.x + pipe.width < ghosty.x - cullDistance) {
        continue;
      }
      
      // Skip pipes that are too far right
      if (pipe.x > ghostyRight + cullDistance) {
        continue;
      }
      
      // Pipe is nearby, perform actual collision check
      if (CollisionDetector.checkPipeCollision(ghosty, pipe)) {
        return true;
      }
    }
    
    return false;
  }
  
  /**
   * Check if Ghosty passed any pipes (for scoring)
   */
  checkScore(ghosty) {
    for (const pipe of this.activePipes) {
      if (pipe.isPassed(ghosty.x)) {
        pipe.passed = true;
        this.eventBus.emit('pipe:passed', pipe);
        this.eventBus.emit('score:increased');
      }
    }
  }
  
  /**
   * Render all active pipes
   */
  render(ctx) {
    for (const pipe of this.activePipes) {
      pipe.render(ctx);
    }
  }
  
  /**
   * Render debug collision boundaries
   */
  renderDebug(ctx) {
    for (const pipe of this.activePipes) {
      pipe.renderDebug(ctx);
    }
  }
  
  /**
   * Reset pipe manager (clear all pipes)
   */
  reset() {
    // Return all active pipes to pool
    for (const pipe of this.activePipes) {
      this._returnPipeToPool(pipe);
    }
    
    this.activePipes = [];
    this.timeSinceLastPipe = 0;
  }
  
  /**
   * Get count of active pipes
   */
  getActivePipeCount() {
    return this.activePipes.length;
  }
  
  /**
   * Get count of pooled pipes
   */
  getPooledPipeCount() {
    return this.pipePool.length;
  }
}
