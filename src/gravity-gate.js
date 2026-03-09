/**
 * GravityGate Class
 * Special red gate that triggers reversed gravity mode
 */

export class GravityGate {
  constructor(x, y, config) {
    this.x = x;
    this.y = y;
    this.width = 60;
    this.height = config.canvas.height;
    this.canvasHeight = config.canvas.height;
    
    // Movement
    this.speed = config.pipes.speed / 60; // Same speed as pipes
    
    // State
    this.activated = false;
    this.passed = false;
    
    // Visual
    this.pulseTime = 0;
    this.pulseSpeed = 0.003;
  }
  
  update(deltaTime) {
    const frameMultiplier = deltaTime / 16.67;
    this.x -= this.speed * frameMultiplier;
    
    // Update pulse animation
    this.pulseTime += deltaTime;
  }
  
  isOffScreen() {
    return this.x + this.width < 0;
  }
  
  /**
   * Check if Ghosty passed through the gate
   */
  checkActivation(ghosty) {
    if (this.activated || this.passed) return false;
    
    const ghostyCenter = ghosty.getCenterX();
    
    // Check if Ghosty is within gate bounds
    if (ghostyCenter > this.x && ghostyCenter < this.x + this.width) {
      this.activated = true;
      return true;
    }
    
    // Mark as passed if Ghosty went past it
    if (ghostyCenter > this.x + this.width) {
      this.passed = true;
    }
    
    return false;
  }
  
  render(ctx) {
    // Pulsing effect
    const pulse = Math.sin(this.pulseTime * this.pulseSpeed);
    const alpha = 0.6 + pulse * 0.2;
    
    ctx.save();
    ctx.globalAlpha = alpha;
    
    // Red gate with gradient
    const gradient = ctx.createLinearGradient(this.x, 0, this.x + this.width, 0);
    gradient.addColorStop(0, 'rgba(255, 0, 0, 0.3)');
    gradient.addColorStop(0.5, 'rgba(255, 0, 0, 0.8)');
    gradient.addColorStop(1, 'rgba(255, 0, 0, 0.3)');
    
    ctx.fillStyle = gradient;
    ctx.fillRect(this.x, 0, this.width, this.canvasHeight);
    
    // Border lines
    ctx.strokeStyle = '#FF0000';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(this.x, 0);
    ctx.lineTo(this.x, this.canvasHeight);
    ctx.stroke();
    
    ctx.beginPath();
    ctx.moveTo(this.x + this.width, 0);
    ctx.lineTo(this.x + this.width, this.canvasHeight);
    ctx.stroke();
    
    // Warning symbol in center
    if (!this.activated) {
      const centerX = this.x + this.width / 2;
      const centerY = this.canvasHeight / 2;
      
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 24px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      
      // Shadow
      ctx.fillStyle = '#000000';
      ctx.fillText('⚠', centerX + 1, centerY + 1);
      
      // Main text
      ctx.fillStyle = '#FFFF00';
      ctx.fillText('⚠', centerX, centerY);
      
      // Label
      ctx.font = 'bold 12px monospace';
      ctx.fillStyle = '#000000';
      ctx.fillText('GRAVITY', centerX + 1, centerY + 21);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText('GRAVITY', centerX, centerY + 20);
    }
    
    ctx.restore();
  }
  
  reset(x) {
    this.x = x;
    this.activated = false;
    this.passed = false;
    this.pulseTime = 0;
  }
}
