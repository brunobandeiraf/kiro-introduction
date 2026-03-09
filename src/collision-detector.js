/**
 * CollisionDetector Class
 * Static methods for collision detection algorithms
 */

export class CollisionDetector {
  /**
   * Check collision between circle and rectangle
   * Uses closest point algorithm for accurate detection
   * 
   * @param {Object} circle - { x, y, radius }
   * @param {Object} rect - { x, y, width, height }
   * @returns {boolean} True if collision detected
   */
  static checkCircleRectCollision(circle, rect) {
    // Find closest point on rectangle to circle center
    const closestX = Math.max(rect.x, Math.min(circle.x, rect.x + rect.width));
    const closestY = Math.max(rect.y, Math.min(circle.y, rect.y + rect.height));
    
    // Calculate distance from circle center to closest point
    const distanceX = circle.x - closestX;
    const distanceY = circle.y - closestY;
    
    // Use squared distance to avoid Math.sqrt (performance optimization)
    const distanceSquared = (distanceX * distanceX) + (distanceY * distanceY);
    const radiusSquared = circle.radius * circle.radius;
    
    return distanceSquared < radiusSquared;
  }
  
  /**
   * Check if circle collides with canvas boundaries
   * 
   * @param {Object} circle - { x, y, radius }
   * @param {number} canvasWidth - Canvas width
   * @param {number} canvasHeight - Canvas height
   * @returns {boolean} True if collision detected
   */
  static checkCircleBoundaryCollision(circle, canvasWidth, canvasHeight) {
    // Check ceiling collision
    if (circle.y - circle.radius <= 0) {
      return true;
    }
    
    // Check ground collision
    if (circle.y + circle.radius >= canvasHeight) {
      return true;
    }
    
    return false;
  }
  
  /**
   * Check if Ghosty collides with a pipe
   * Pipe consists of two rectangles (top and bottom segments)
   * 
   * @param {Object} ghosty - Ghosty object with getCollisionCircle method
   * @param {Object} pipe - Pipe object with getTopPipeRect and getBottomPipeRect methods
   * @returns {boolean} True if collision detected
   */
  static checkPipeCollision(ghosty, pipe) {
    const circle = ghosty.getCollisionCircle();
    
    // First check if Ghosty is inside a hole
    if (pipe.isPointInHole(circle.x, circle.y)) {
      return false; // No collision if in hole
    }
    
    const topPipe = pipe.getTopPipeRect();
    const bottomPipe = pipe.getBottomPipeRect();
    
    // Check collision with either pipe segment
    return this.checkCircleRectCollision(circle, topPipe) ||
           this.checkCircleRectCollision(circle, bottomPipe);
  }
  
  /**
   * AABB (Axis-Aligned Bounding Box) collision detection
   * Fast but less accurate than circle-rectangle for circular objects
   * 
   * @param {Object} rect1 - { x, y, width, height }
   * @param {Object} rect2 - { x, y, width, height }
   * @returns {boolean} True if rectangles overlap
   */
  static checkAABBCollision(rect1, rect2) {
    return rect1.x < rect2.x + rect2.width &&
           rect1.x + rect1.width > rect2.x &&
           rect1.y < rect2.y + rect2.height &&
           rect1.y + rect1.height > rect2.y;
  }
  
  /**
   * Circle-to-circle collision detection
   * 
   * @param {Object} circle1 - { x, y, radius }
   * @param {Object} circle2 - { x, y, radius }
   * @returns {boolean} True if circles overlap
   */
  static checkCircleCircleCollision(circle1, circle2) {
    const dx = circle2.x - circle1.x;
    const dy = circle2.y - circle1.y;
    const distanceSquared = dx * dx + dy * dy;
    const radiusSum = circle1.radius + circle2.radius;
    const radiusSumSquared = radiusSum * radiusSum;
    
    return distanceSquared < radiusSumSquared;
  }
  
  /**
   * Debug: Draw collision circle
   */
  static debugDrawCircle(ctx, circle) {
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
   * Debug: Draw collision rectangle
   */
  static debugDrawRect(ctx, rect) {
    ctx.save();
    ctx.strokeStyle = 'blue';
    ctx.lineWidth = 2;
    ctx.strokeRect(rect.x, rect.y, rect.width, rect.height);
    ctx.restore();
  }
}
