/**
 * CloudSystem Class
 * Manages parallax cloud layers with different speeds and transparency
 */

class Cloud {
  constructor(x, y, speed, scale = 1, layer = 0) {
    this.x = x;
    this.y = y;
    this.speed = speed;
    this.scale = scale;
    this.layer = layer;
    
    // Opacity based on layer (far clouds more transparent)
    this.opacity = layer === 0 ? 0.3 : (layer === 1 ? 0.5 : 0.7);
  }
  
  update(deltaTime) {
    const frameMultiplier = deltaTime / 16.67;
    this.x -= this.speed * frameMultiplier;
    
    // Respawn on right when off left edge
    if (this.x < -150) {
      this.x = 850; // Slightly off right edge
      this.y = Math.random() * 250; // Keep in upper portion
    }
  }
  
  render(ctx) {
    ctx.save();
    ctx.globalAlpha = this.opacity;
    ctx.fillStyle = '#FFFFFF';
    
    // Simple cloud shape using circles
    const baseX = this.x;
    const baseY = this.y;
    const size = 20 * this.scale;
    
    ctx.beginPath();
    ctx.arc(baseX, baseY, size, 0, Math.PI * 2);
    ctx.arc(baseX + size, baseY, size * 0.8, 0, Math.PI * 2);
    ctx.arc(baseX + size * 1.8, baseY, size * 0.9, 0, Math.PI * 2);
    ctx.arc(baseX + size * 0.9, baseY - size * 0.5, size * 0.7, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.restore();
  }
}

export class CloudSystem {
  constructor(canvasWidth, canvasHeight) {
    this.canvasWidth = canvasWidth;
    this.canvasHeight = canvasHeight;
    this.clouds = [];
    this._spawnInitialClouds();
  }
  
  _spawnInitialClouds() {
    // Layer 0: Far clouds (slowest, most transparent)
    for (let i = 0; i < 3; i++) {
      const x = Math.random() * this.canvasWidth;
      const y = Math.random() * 200;
      const speed = 0.2 + Math.random() * 0.2; // 0.2-0.4 px/frame
      const scale = 0.8 + Math.random() * 0.4; // 0.8-1.2
      this.clouds.push(new Cloud(x, y, speed, scale, 0));
    }
    
    // Layer 1: Middle clouds (medium speed, medium transparency)
    for (let i = 0; i < 4; i++) {
      const x = Math.random() * this.canvasWidth;
      const y = Math.random() * 250;
      const speed = 0.5 + Math.random() * 0.3; // 0.5-0.8 px/frame
      const scale = 0.6 + Math.random() * 0.5; // 0.6-1.1
      this.clouds.push(new Cloud(x, y, speed, scale, 1));
    }
    
    // Layer 2: Near clouds (fastest, least transparent)
    for (let i = 0; i < 3; i++) {
      const x = Math.random() * this.canvasWidth;
      const y = Math.random() * 200;
      const speed = 1.0 + Math.random() * 0.5; // 1.0-1.5 px/frame
      const scale = 0.5 + Math.random() * 0.6; // 0.5-1.1
      this.clouds.push(new Cloud(x, y, speed, scale, 2));
    }
    
    // Sort by layer for proper rendering order (far to near)
    this.clouds.sort((a, b) => a.layer - b.layer);
  }
  
  update(deltaTime) {
    for (const cloud of this.clouds) {
      cloud.update(deltaTime);
    }
  }
  
  render(ctx) {
    for (const cloud of this.clouds) {
      cloud.render(ctx);
    }
  }
  
  reset() {
    this.clouds = [];
    this._spawnInitialClouds();
  }
}
