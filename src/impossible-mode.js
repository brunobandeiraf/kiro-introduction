/**
 * ImpossibleMode Class
 * Manages reversed gravity mode with countdown timer
 */

export class ImpossibleMode {
  constructor(eventBus) {
    this.eventBus = eventBus;
    this.active = false;
    this.duration = 10000; // 10 seconds
    this.timeRemaining = 0;
    
    this._setupEventListeners();
  }
  
  _setupEventListeners() {
    this.eventBus.on('gravity-gate:activated', () => this.activate());
  }
  
  activate() {
    if (this.active) {
      // Extend duration if already active
      this.timeRemaining = Math.min(this.timeRemaining + this.duration, this.duration);
    } else {
      this.active = true;
      this.timeRemaining = this.duration;
      this.eventBus.emit('impossible-mode:activated');
    }
  }
  
  update(deltaTime) {
    if (this.active) {
      this.timeRemaining -= deltaTime;
      
      if (this.timeRemaining <= 0) {
        this.deactivate();
      }
    }
  }
  
  deactivate() {
    this.active = false;
    this.timeRemaining = 0;
    this.eventBus.emit('impossible-mode:deactivated');
  }
  
  isActive() {
    return this.active;
  }
  
  getTimeRemaining() {
    return Math.max(0, this.timeRemaining);
  }
  
  getTimeRemainingSeconds() {
    return Math.ceil(this.getTimeRemaining() / 1000);
  }
  
  /**
   * Render countdown timer in top-left corner
   */
  renderTimer(ctx) {
    if (!this.active) return;
    
    const seconds = this.getTimeRemainingSeconds();
    const progress = this.timeRemaining / this.duration;
    
    // Position
    const x = 40;
    const y = 100;
    
    ctx.save();
    
    // Background box
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(x - 10, y - 35, 120, 50);
    
    // Border (color changes based on time remaining)
    if (seconds <= 3) {
      ctx.strokeStyle = '#FF0000'; // Red when almost done
    } else if (seconds <= 5) {
      ctx.strokeStyle = '#FFA500'; // Orange
    } else {
      ctx.strokeStyle = '#FF00FF'; // Magenta
    }
    ctx.lineWidth = 3;
    ctx.strokeRect(x - 10, y - 35, 120, 50);
    
    // Label
    ctx.font = 'bold 12px monospace';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    
    ctx.fillStyle = '#000000';
    ctx.fillText('IMPOSSIBLE', x + 1, y - 29);
    ctx.fillStyle = '#FF00FF';
    ctx.fillText('IMPOSSIBLE', x, y - 30);
    
    // Timer
    ctx.font = 'bold 24px monospace';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    
    // Pulsing effect when low on time
    let scale = 1;
    if (seconds <= 3) {
      scale = 1 + Math.sin(Date.now() * 0.01) * 0.1;
    }
    
    ctx.save();
    ctx.translate(x + 30, y - 5);
    ctx.scale(scale, scale);
    ctx.translate(-(x + 30), -(y - 5));
    
    // Shadow
    ctx.fillStyle = '#000000';
    ctx.fillText(`${seconds}s`, x + 1, y - 4);
    
    // Main text
    if (seconds <= 3) {
      ctx.fillStyle = '#FF0000';
    } else {
      ctx.fillStyle = '#FFFFFF';
    }
    ctx.fillText(`${seconds}s`, x, y - 5);
    
    ctx.restore();
    
    // Progress bar
    const barWidth = 100;
    const barHeight = 4;
    const barX = x;
    const barY = y + 20;
    
    // Background
    ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.fillRect(barX, barY, barWidth, barHeight);
    
    // Progress
    const progressWidth = barWidth * progress;
    const progressGradient = ctx.createLinearGradient(barX, 0, barX + progressWidth, 0);
    progressGradient.addColorStop(0, '#FF00FF');
    progressGradient.addColorStop(1, '#FF0000');
    ctx.fillStyle = progressGradient;
    ctx.fillRect(barX, barY, progressWidth, barHeight);
    
    ctx.restore();
  }
  
  reset() {
    this.active = false;
    this.timeRemaining = 0;
  }
}
