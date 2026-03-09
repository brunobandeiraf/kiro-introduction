/**
 * Pipe Class (Wall Obstacle)
 * Represents a pipe obstacle with top and bottom segments and a gap
 */

export class Pipe {
  constructor(x, gapY, gapSize, config) {
    // Position
    this.x = x;
    this.gapY = gapY;
    this.gapSize = gapSize;
    
    // Dimensions
    this.width = config.pipes.width;
    
    // Movement
    this.speed = config.pipes.speed / 60; // px/s to px/frame
    
    // Scoring
    this.passed = false;
    
    // Store canvas height for rendering
    this.canvasHeight = config.canvas.height;
    
    // Colors
    this.colorMain = config.colors?.pipe || '#228B22';
    this.colorBorder = config.colors?.pipeBorder || '#006400';
    
    // Laser holes
    this.holes = []; // Array of {x, y, radius}
  }
  
  /**
   * Update pipe position
   */
  update(deltaTime) {
    const frameMultiplier = deltaTime / 16.67;
    this.x -= this.speed * frameMultiplier;
  }
  
  /**
   * Check if pipe is off-screen
   */
  isOffScreen() {
    return this.x + this.width < 0;
  }
  
  /**
   * Check if Ghosty has passed this pipe
   */
  isPassed(ghostyX) {
    return !this.passed && ghostyX > this.x + this.width;
  }
  
  /**
   * Get top pipe rectangle for collision
   */
  getTopPipeRect() {
    return {
      x: this.x,
      y: 0,
      width: this.width,
      height: this.gapY - this.gapSize / 2,
    };
  }
  
  /**
   * Get bottom pipe rectangle for collision
   */
  getBottomPipeRect() {
    return {
      x: this.x,
      y: this.gapY + this.gapSize / 2,
      width: this.width,
      height: this.canvasHeight - (this.gapY + this.gapSize / 2),
    };
  }
  
  /**
   * Add a hole to the pipe
   */
  addHole(worldX, worldY, radius) {
    // Convert world coordinates to pipe-relative coordinates
    const relativeX = worldX - this.x;
    const relativeY = worldY;
    
    this.holes.push({ x: relativeX, y: relativeY, radius });
  }
  
  /**
   * Check if a point is inside any hole
   */
  isPointInHole(worldX, worldY) {
    for (const hole of this.holes) {
      const holeWorldX = this.x + hole.x;
      const dx = worldX - holeWorldX;
      const dy = worldY - hole.y;
      const distanceSquared = dx * dx + dy * dy;
      
      if (distanceSquared < hole.radius * hole.radius) {
        return true;
      }
    }
    return false;
  }
  
  /**
   * Render pipe with top and bottom segments
   */
  render(ctx) {
    const topHeight = this.gapY - this.gapSize / 2;
    const bottomY = this.gapY + this.gapSize / 2;
    const bottomHeight = this.canvasHeight - bottomY;
    
    // Draw top pipe
    this._drawPipeSegment(ctx, this.x, 0, this.width, topHeight, true);
    
    // Draw bottom pipe
    this._drawPipeSegment(ctx, this.x, bottomY, this.width, bottomHeight, false);
  }
  
  /**
   * Draw a single pipe segment with border and holes
   */
  _drawPipeSegment(ctx, x, y, width, height, isTop) {
    // Round coordinates for pixel-perfect rendering
    const renderX = Math.floor(x);
    const renderY = Math.floor(y);
    
    ctx.save();
    
    // Create clipping path for holes
    ctx.beginPath();
    ctx.rect(renderX, renderY, width, height);
    
    // Cut out holes
    for (const hole of this.holes) {
      const holeWorldX = this.x + hole.x;
      const holeY = hole.y;
      
      // Check if hole intersects this pipe segment
      if ((isTop && holeY < y + height) || (!isTop && holeY > y)) {
        ctx.arc(holeWorldX, holeY, hole.radius, 0, Math.PI * 2, true);
      }
    }
    ctx.clip();
    
    // Main pipe body
    ctx.fillStyle = this.colorMain;
    ctx.fillRect(renderX, renderY, width, height);
    
    // Pipe border
    ctx.strokeStyle = this.colorBorder;
    ctx.lineWidth = 3;
    ctx.strokeRect(renderX, renderY, width, height);
    
    // Highlight for 3D effect
    ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.fillRect(renderX + 2, renderY + 2, 8, height - 4);
    
    ctx.restore();
    
    // Draw hole edges
    for (const hole of this.holes) {
      const holeWorldX = this.x + hole.x;
      const holeY = hole.y;
      
      // Check if hole intersects this pipe segment
      if ((isTop && holeY < y + height) || (!isTop && holeY > y)) {
        ctx.save();
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(holeWorldX, holeY, hole.radius, 0, Math.PI * 2);
        ctx.stroke();
        
        // Inner glow
        ctx.strokeStyle = 'rgba(255, 0, 255, 0.5)';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
      }
    }
  }
  
  /**
   * Render debug collision boundaries
   */
  renderDebug(ctx) {
    const topRect = this.getTopPipeRect();
    const bottomRect = this.getBottomPipeRect();
    
    ctx.save();
    ctx.strokeStyle = 'blue';
    ctx.lineWidth = 2;
    
    // Top pipe boundary
    ctx.strokeRect(topRect.x, topRect.y, topRect.width, topRect.height);
    
    // Bottom pipe boundary
    ctx.strokeRect(bottomRect.x, bottomRect.y, bottomRect.width, bottomRect.height);
    
    // Gap visualization
    ctx.strokeStyle = 'green';
    ctx.strokeRect(this.x, this.gapY - this.gapSize / 2, this.width, this.gapSize);
    
    ctx.restore();
  }
  
  /**
   * Reset pipe to new position and gap
   */
  reset(x, gapY, gapSize) {
    this.x = x;
    this.gapY = gapY;
    this.gapSize = gapSize;
    this.passed = false;
    this.holes = [];
  }
}
