/**
 * CameraShake Class
 * Screen shake effect for impact feedback
 */

export class CameraShake {
  constructor() {
    this.intensity = 0;
    this.duration = 0;
    this.offset = { x: 0, y: 0 };
    this.frequency = 30; // Shake frequency in Hz
    this.decay = 0.95;   // Exponential decay
  }
  
  /**
   * Trigger camera shake
   * @param {number} intensity - Shake intensity in pixels (default: 5)
   * @param {number} duration - Shake duration in milliseconds (default: 200)
   */
  shake(intensity = 5, duration = 200) {
    this.intensity = Math.max(this.intensity, intensity);
    this.duration = Math.max(this.duration, duration);
  }
  
  /**
   * Update shake effect
   */
  update(deltaTime) {
    if (this.duration > 0) {
      this.duration -= deltaTime;
      
      // Calculate shake with decay
      const progress = 1 - (this.duration / 200);
      const currentIntensity = this.intensity * Math.pow(this.decay, progress * 10);
      
      // Perlin-like noise for smooth shake
      const time = performance.now() * this.frequency / 1000;
      this.offset.x = Math.sin(time * 2.5) * currentIntensity;
      this.offset.y = Math.cos(time * 3.7) * currentIntensity;
    } else {
      // Smooth return to center
      this.offset.x *= 0.8;
      this.offset.y *= 0.8;
      
      if (Math.abs(this.offset.x) < 0.1) this.offset.x = 0;
      if (Math.abs(this.offset.y) < 0.1) this.offset.y = 0;
    }
  }
  
  /**
   * Apply shake offset to canvas context
   */
  apply(ctx) {
    ctx.translate(this.offset.x, this.offset.y);
  }
  
  /**
   * Reset shake effect
   */
  reset() {
    this.intensity = 0;
    this.duration = 0;
    this.offset.x = 0;
    this.offset.y = 0;
  }
  
  /**
   * Check if shake is active
   */
  isActive() {
    return this.duration > 0 || 
           Math.abs(this.offset.x) > 0.1 || 
           Math.abs(this.offset.y) > 0.1;
  }
}
