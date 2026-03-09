/**
 * Ghosty Character Class
 * Main player character with physics, animation, and collision detection
 */

const GHOSTY_ANIMATIONS = {
  idle: {
    frames: [0, 1],
    frameWidth: 32,
    frameHeight: 32,
    duration: 200,
    loop: true,
  },
  flap: {
    frames: [2, 3, 4],
    frameWidth: 32,
    frameHeight: 32,
    duration: 100,
    loop: true,
  },
  death: {
    frames: [5, 6, 7, 8],
    frameWidth: 32,
    frameHeight: 32,
    duration: 150,
    loop: false,
  },
};

export class Ghosty {
  constructor(x, y, config) {
    // Position
    this.x = x;
    this.y = y;
    
    // Dimensions
    this.width = config.ghosty.width;
    this.height = config.ghosty.height;
    this.radius = config.ghosty.radius;
    
    // Cache center offsets for performance
    this.centerOffsetX = this.width / 2;
    this.centerOffsetY = this.height / 2;
    
    // Physics properties
    this.velocityY = 0;
    this.rotation = 0;
    this.targetRotation = 0;
    this.gravityReversed = false;
    
    // Physics constants (per-frame values)
    this.gravity = config.ghosty.gravity / 3600; // px/s² to px/frame²
    this.jumpVelocity = config.ghosty.jumpVelocity / 60; // px/s to px/frame
    this.maxFallSpeed = config.ghosty.maxFallSpeed / 60; // px/s to px/frame
    this.rotationSpeed = config.ghosty.rotationSpeed;
    this.maxRotation = config.ghosty.maxRotation;
    
    // Animation state
    this.currentAnimation = 'idle';
    this.currentFrame = 0;
    this.frameTime = 0;
    this.sprite = null;
    
    // Idle bobbing effect
    this.idleBobOffset = 0;
    this.idleBobTime = 0;
  }
  
  /**
   * Load sprite sheet
   */
  async loadSprite(spritePath) {
    return new Promise((resolve, reject) => {
      this.sprite = new Image();
      this.sprite.onload = () => resolve();
      this.sprite.onerror = reject;
      this.sprite.src = spritePath;
    });
  }
  
  /**
   * Apply jump impulse
   */
  jump() {
    if (this.gravityReversed) {
      // In reversed gravity, jump goes down
      this.velocityY = -this.jumpVelocity;
    } else {
      // Normal jump goes up
      this.velocityY = this.jumpVelocity;
    }
  }
  
  /**
   * Set gravity reversed state
   */
  setGravityReversed(reversed) {
    this.gravityReversed = reversed;
  }
  
  /**
   * Update physics and animation
   */
  update(deltaTime, gameState, impossibleMode = false) {
    const frameMultiplier = deltaTime / 16.67;
    
    // Update animation
    this._updateAnimation(deltaTime, gameState);
    
    // Update physics only in playing state
    if (gameState === 'playing') {
      this._applyGravity(frameMultiplier);
      this._updatePosition(frameMultiplier);
      this._updateRotation(frameMultiplier);
    } else if (gameState === 'menu') {
      this._updateIdleBob(deltaTime);
    }
  }
  
  /**
   * Apply gravity to velocity
   */
  _applyGravity(frameMultiplier) {
    if (this.gravityReversed) {
      // Reversed gravity: pull upward
      this.velocityY -= this.gravity * frameMultiplier;
      // Clamp to terminal velocity (upward)
      this.velocityY = Math.max(this.velocityY, -this.maxFallSpeed);
    } else {
      // Normal gravity: pull downward
      this.velocityY += this.gravity * frameMultiplier;
      // Clamp to terminal velocity (downward)
      this.velocityY = Math.min(this.velocityY, this.maxFallSpeed);
    }
  }
  
  /**
   * Update position from velocity
   */
  _updatePosition(frameMultiplier) {
    this.y += this.velocityY * frameMultiplier;
  }
  
  /**
   * Update rotation based on velocity
   */
  _updateRotation(frameMultiplier) {
    // Calculate target rotation
    this.targetRotation = this.velocityY * this.rotationSpeed;
    
    // Clamp to max rotation
    this.targetRotation = Math.max(
      -this.maxRotation,
      Math.min(this.maxRotation, this.targetRotation)
    );
    
    // Smooth interpolation
    const lerpFactor = 0.15 * frameMultiplier;
    this.rotation += (this.targetRotation - this.rotation) * lerpFactor;
  }
  
  /**
   * Update idle bobbing animation
   */
  _updateIdleBob(deltaTime) {
    this.idleBobTime += deltaTime;
    const bobAmount = 10;
    const bobSpeed = 0.002;
    this.idleBobOffset = Math.sin(this.idleBobTime * bobSpeed) * bobAmount;
  }
  
  /**
   * Update animation state and frames
   */
  _updateAnimation(deltaTime, gameState) {
    // Select animation based on game state
    let targetAnimation = 'idle';
    if (gameState === 'game_over') {
      targetAnimation = 'death';
    } else if (gameState === 'playing') {
      targetAnimation = 'flap';
    }
    
    // Change animation if needed
    if (this.currentAnimation !== targetAnimation) {
      this.setAnimation(targetAnimation);
    }
    
    // Update frame timing
    const anim = GHOSTY_ANIMATIONS[this.currentAnimation];
    this.frameTime += deltaTime;
    
    if (this.frameTime >= anim.duration) {
      this.frameTime = 0;
      this.currentFrame++;
      
      if (this.currentFrame >= anim.frames.length) {
        if (anim.loop) {
          this.currentFrame = 0;
        } else {
          this.currentFrame = anim.frames.length - 1;
        }
      }
    }
  }
  
  /**
   * Set animation state
   */
  setAnimation(name) {
    if (this.currentAnimation === name) return;
    
    this.currentAnimation = name;
    this.currentFrame = 0;
    this.frameTime = 0;
  }
  
  /**
   * Get current frame index from sprite sheet
   */
  getCurrentFrameIndex() {
    const anim = GHOSTY_ANIMATIONS[this.currentAnimation];
    return anim.frames[this.currentFrame];
  }
  
  /**
   * Get collision circle for detection
   */
  getCollisionCircle() {
    return {
      x: this.x + this.centerOffsetX,
      y: this.y + this.centerOffsetY,
      radius: this.radius,
    };
  }
  
  /**
   * Get center position
   */
  getCenterX() {
    return this.x + this.centerOffsetX;
  }
  
  getCenterY() {
    return this.y + this.centerOffsetY;
  }
  
  /**
   * Render Ghosty with rotation and animation
   */
  render(ctx) {
    if (!this.sprite) return;
    
    const frameIndex = this.getCurrentFrameIndex();
    const anim = GHOSTY_ANIMATIONS[this.currentAnimation];
    
    // Calculate source rectangle in sprite sheet
    const sourceX = frameIndex * anim.frameWidth;
    const sourceY = 0;
    
    // Apply idle bob offset
    const renderY = this.y + this.idleBobOffset;
    
    ctx.save();
    
    // Apply rotation
    ctx.translate(this.x + this.centerOffsetX, renderY + this.centerOffsetY);
    ctx.rotate(this.rotation);
    
    // Draw sprite
    ctx.drawImage(
      this.sprite,
      sourceX, sourceY, anim.frameWidth, anim.frameHeight,
      -this.centerOffsetX, -this.centerOffsetY, this.width, this.height
    );
    
    ctx.restore();
  }
  
  /**
   * Render debug hitbox
   */
  renderDebug(ctx) {
    const circle = this.getCollisionCircle();
    
    ctx.save();
    ctx.strokeStyle = 'red';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(circle.x, circle.y, circle.radius, 0, Math.PI * 2);
    ctx.stroke();
    
    // Draw center point
    ctx.fillStyle = 'red';
    ctx.fillRect(circle.x - 2, circle.y - 2, 4, 4);
    ctx.restore();
  }
  
  /**
   * Reset to initial state
   */
  reset(x, y) {
    this.x = x;
    this.y = y;
    this.velocityY = 0;
    this.rotation = 0;
    this.targetRotation = 0;
    this.gravityReversed = false;
    this.currentAnimation = 'idle';
    this.currentFrame = 0;
    this.frameTime = 0;
    this.idleBobOffset = 0;
    this.idleBobTime = 0;
  }
}
