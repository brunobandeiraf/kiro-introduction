/**
 * ScreenFlash Class
 * Screen flash effect for visual feedback
 */

export class ScreenFlash {
  constructor() {
    this.flashes = [];
  }
  
  /**
   * Trigger screen flash
   * @param {number} duration - Flash duration in milliseconds (default: 200)
   * @param {string} color - Flash color (default: '#FFFFFF')
   * @param {number} intensity - Flash intensity/alpha (default: 0.6)
   */
  flash(duration = 200, color = '#FFFFFF', intensity = 0.6) {
    this.flashes.push({
      duration,
      elapsed: 0,
      color,
      maxIntensity: intensity,
      alpha: intensity,
    });
  }
  
  /**
   * Update all active flashes
   */
  update(deltaTime) {
    for (let i = this.flashes.length - 1; i >= 0; i--) {
      const flash = this.flashes[i];
      flash.elapsed += deltaTime;
      
      // Linear fade out
      const progress = flash.elapsed / flash.duration;
      flash.alpha = flash.maxIntensity * (1 - progress);
      
      if (flash.elapsed >= flash.duration) {
        this.flashes.splice(i, 1);
      }
    }
  }
  
  /**
   * Render all active flashes
   */
  render(ctx) {
    for (const flash of this.flashes) {
      ctx.save();
      ctx.globalAlpha = flash.alpha;
      ctx.fillStyle = flash.color;
      ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
      ctx.restore();
    }
  }
  
  /**
   * Clear all flashes
   */
  clear() {
    this.flashes = [];
  }
  
  /**
   * Check if any flash is active
   */
  isActive() {
    return this.flashes.length > 0;
  }
}
