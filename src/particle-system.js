/**
 * ParticleSystem Class
 * Manages particle effects for visual feedback
 */

class Particle {
  constructor(x, y, velocityX, velocityY, color, lifetime) {
    this.x = x;
    this.y = y;
    this.velocityX = velocityX;
    this.velocityY = velocityY;
    this.color = color;
    this.lifetime = lifetime;
    this.age = 0;
    this.size = 3 + Math.random() * 3;
    this.alpha = 1;
  }
  
  update(deltaTime) {
    const frameMultiplier = deltaTime / 16.67;
    
    // Update position
    this.x += this.velocityX * frameMultiplier;
    this.y += this.velocityY * frameMultiplier;
    
    // Apply gravity
    this.velocityY += 0.2 * frameMultiplier;
    
    // Update age and fade
    this.age += deltaTime;
    this.alpha = 1 - (this.age / this.lifetime);
  }
  
  render(ctx) {
    ctx.save();
    ctx.globalAlpha = this.alpha;
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  
  isDead() {
    return this.age >= this.lifetime;
  }
}

export class ParticleSystem {
  constructor() {
    this.particles = [];
  }
  
  /**
   * Emit particles
   * @param {number} x - X position
   * @param {number} y - Y position
   * @param {number} count - Number of particles
   * @param {Object} config - Particle configuration
   */
  emit(x, y, count, config = {}) {
    const defaults = {
      color: '#FFFFFF',
      lifetime: 1000,
      speedMin: -3,
      speedMax: 3,
      angleMin: 0,
      angleMax: Math.PI * 2,
    };
    
    const settings = { ...defaults, ...config };
    
    for (let i = 0; i < count; i++) {
      const angle = settings.angleMin + 
                    Math.random() * (settings.angleMax - settings.angleMin);
      const speed = settings.speedMin + 
                    Math.random() * (settings.speedMax - settings.speedMin);
      
      const velocityX = Math.cos(angle) * speed;
      const velocityY = Math.sin(angle) * speed;
      
      this.particles.push(new Particle(
        x, y, velocityX, velocityY, settings.color, settings.lifetime
      ));
    }
  }
  
  /**
   * Update all particles
   */
  update(deltaTime) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      this.particles[i].update(deltaTime);
      
      if (this.particles[i].isDead()) {
        this.particles.splice(i, 1);
      }
    }
  }
  
  /**
   * Render all particles
   */
  render(ctx) {
    for (const particle of this.particles) {
      particle.render(ctx);
    }
  }
  
  /**
   * Clear all particles
   */
  clear() {
    this.particles = [];
  }
  
  /**
   * Get active particle count
   */
  getCount() {
    return this.particles.length;
  }
}
