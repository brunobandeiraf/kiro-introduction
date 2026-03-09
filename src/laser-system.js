/**
 * LaserSystem Class
 * Manages laser shooting with recharge timer
 */

class LaserBeam {
  constructor(x, y, angle) {
    this.x = x;
    this.y = y;
    this.angle = angle;
    this.length = 0;
    this.maxLength = 800;
    this.speed = 20; // px per frame
    this.width = 4;
    this.active = true;
    this.lifetime = 500; // ms
    this.age = 0;
  }
  
  update(deltaTime) {
    const frameMultiplier = deltaTime / 16.67;
    
    // Extend laser beam
    if (this.length < this.maxLength) {
      this.length += this.speed * frameMultiplier;
    }
    
    // Age the beam
    this.age += deltaTime;
    if (this.age >= this.lifetime) {
      this.active = false;
    }
  }
  
  render(ctx) {
    if (!this.active) return;
    
    const alpha = 1 - (this.age / this.lifetime);
    
    ctx.save();
    ctx.globalAlpha = alpha;
    
    // Outer glow
    ctx.strokeStyle = '#FF00FF';
    ctx.lineWidth = this.width + 4;
    ctx.shadowBlur = 20;
    ctx.shadowColor = '#FF00FF';
    ctx.beginPath();
    ctx.moveTo(this.x, this.y);
    ctx.lineTo(
      this.x + Math.cos(this.angle) * this.length,
      this.y + Math.sin(this.angle) * this.length
    );
    ctx.stroke();
    
    // Inner beam
    ctx.shadowBlur = 0;
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = this.width;
    ctx.beginPath();
    ctx.moveTo(this.x, this.y);
    ctx.lineTo(
      this.x + Math.cos(this.angle) * this.length,
      this.y + Math.sin(this.angle) * this.length
    );
    ctx.stroke();
    
    ctx.restore();
  }
  
  getEndPoint() {
    return {
      x: this.x + Math.cos(this.angle) * this.length,
      y: this.y + Math.sin(this.angle) * this.length,
    };
  }
  
  intersectsRect(rect) {
    // Simple line-rectangle intersection
    const endX = this.x + Math.cos(this.angle) * this.length;
    const endY = this.y + Math.sin(this.angle) * this.length;
    
    // Check if line passes through rectangle
    return this._lineIntersectsRect(this.x, this.y, endX, endY, rect);
  }
  
  _lineIntersectsRect(x1, y1, x2, y2, rect) {
    // Check if either endpoint is inside rectangle
    if (this._pointInRect(x1, y1, rect) || this._pointInRect(x2, y2, rect)) {
      return true;
    }
    
    // Check if line intersects any edge of rectangle
    return this._lineIntersectsLine(x1, y1, x2, y2, rect.x, rect.y, rect.x + rect.width, rect.y) ||
           this._lineIntersectsLine(x1, y1, x2, y2, rect.x + rect.width, rect.y, rect.x + rect.width, rect.y + rect.height) ||
           this._lineIntersectsLine(x1, y1, x2, y2, rect.x, rect.y + rect.height, rect.x + rect.width, rect.y + rect.height) ||
           this._lineIntersectsLine(x1, y1, x2, y2, rect.x, rect.y, rect.x, rect.y + rect.height);
  }
  
  _pointInRect(x, y, rect) {
    return x >= rect.x && x <= rect.x + rect.width &&
           y >= rect.y && y <= rect.y + rect.height;
  }
  
  _lineIntersectsLine(x1, y1, x2, y2, x3, y3, x4, y4) {
    const denom = (y4 - y3) * (x2 - x1) - (x4 - x3) * (y2 - y1);
    if (denom === 0) return false;
    
    const ua = ((x4 - x3) * (y1 - y3) - (y4 - y3) * (x1 - x3)) / denom;
    const ub = ((x2 - x1) * (y1 - y3) - (y2 - y1) * (x1 - x3)) / denom;
    
    return ua >= 0 && ua <= 1 && ub >= 0 && ub <= 1;
  }
}

export class LaserSystem {
  constructor(eventBus) {
    this.eventBus = eventBus;
    this.rechargeTime = 20000; // 20 seconds
    this.timeUntilReady = 0; // Start ready
    this.ready = true;
    this.activeBeams = [];
    this.holeRadius = 70; // Radius of hole created in pipe
  }
  
  update(deltaTime) {
    // Update recharge timer
    if (!this.ready) {
      this.timeUntilReady -= deltaTime;
      if (this.timeUntilReady <= 0) {
        this.ready = true;
        this.timeUntilReady = 0;
        this.eventBus.emit('laser:ready');
      }
    }
    
    // Update active beams
    for (let i = this.activeBeams.length - 1; i >= 0; i--) {
      this.activeBeams[i].update(deltaTime);
      if (!this.activeBeams[i].active) {
        this.activeBeams.splice(i, 1);
      }
    }
  }
  
  shoot(x, y, angle = 0) {
    if (!this.ready) return false;
    
    // Fire laser
    const beam = new LaserBeam(x, y, angle);
    this.activeBeams.push(beam);
    
    // Start recharge
    this.ready = false;
    this.timeUntilReady = this.rechargeTime;
    
    this.eventBus.emit('laser:fired', { x, y, angle, beam });
    
    return beam;
  }
  
  render(ctx) {
    for (const beam of this.activeBeams) {
      beam.render(ctx);
    }
  }
  
  /**
   * Render recharge timer in bottom-left corner
   */
  renderTimer(ctx, canvasHeight) {
    const x = 40;
    const y = canvasHeight - 60;
    
    ctx.save();
    
    // Background box
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(x - 10, y - 35, 120, 50);
    
    // Border (color changes based on ready state)
    if (this.ready) {
      ctx.strokeStyle = '#00FF00'; // Green when ready
    } else {
      const progress = 1 - (this.timeUntilReady / this.rechargeTime);
      if (progress < 0.5) {
        ctx.strokeStyle = '#FF0000'; // Red
      } else if (progress < 0.8) {
        ctx.strokeStyle = '#FFA500'; // Orange
      } else {
        ctx.strokeStyle = '#FFFF00'; // Yellow
      }
    }
    ctx.lineWidth = 3;
    ctx.strokeRect(x - 10, y - 35, 120, 50);
    
    // Label
    ctx.font = 'bold 12px monospace';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    
    ctx.fillStyle = '#000000';
    ctx.fillText('LASER', x + 1, y - 29);
    ctx.fillStyle = '#FF00FF';
    ctx.fillText('LASER', x, y - 30);
    
    // Timer or READY
    ctx.font = 'bold 20px monospace';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    
    if (this.ready) {
      // Pulsing READY text
      const pulse = Math.sin(Date.now() * 0.005);
      const scale = 1 + pulse * 0.1;
      
      ctx.save();
      ctx.translate(x + 20, y - 5);
      ctx.scale(scale, scale);
      ctx.translate(-(x + 20), -(y - 5));
      
      ctx.fillStyle = '#000000';
      ctx.fillText('READY', x + 1, y - 4);
      ctx.fillStyle = '#00FF00';
      ctx.fillText('READY', x, y - 5);
      
      ctx.restore();
    } else {
      // Countdown
      const seconds = Math.ceil(this.timeUntilReady / 1000);
      
      ctx.fillStyle = '#000000';
      ctx.fillText(`${seconds}s`, x + 1, y - 4);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(`${seconds}s`, x, y - 5);
    }
    
    // Progress bar
    const barWidth = 100;
    const barHeight = 4;
    const barX = x;
    const barY = y + 20;
    
    // Background
    ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.fillRect(barX, barY, barWidth, barHeight);
    
    // Progress
    if (!this.ready) {
      const progress = 1 - (this.timeUntilReady / this.rechargeTime);
      const progressWidth = barWidth * progress;
      const progressGradient = ctx.createLinearGradient(barX, 0, barX + progressWidth, 0);
      progressGradient.addColorStop(0, '#FF0000');
      progressGradient.addColorStop(0.5, '#FFA500');
      progressGradient.addColorStop(1, '#00FF00');
      ctx.fillStyle = progressGradient;
      ctx.fillRect(barX, barY, progressWidth, barHeight);
    } else {
      // Full green bar when ready
      ctx.fillStyle = '#00FF00';
      ctx.fillRect(barX, barY, barWidth, barHeight);
    }
    
    ctx.restore();
  }
  
  isReady() {
    return this.ready;
  }
  
  getActiveBeams() {
    return this.activeBeams;
  }
  
  reset() {
    this.ready = true;
    this.timeUntilReady = 0;
    this.activeBeams = [];
  }
}
