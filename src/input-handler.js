/**
 * InputHandler Class
 * Processes keyboard, mouse, and touch input
 */

export class InputHandler {
  constructor(eventBus, canvas) {
    this.eventBus = eventBus;
    this.canvas = canvas;
    this.validKeys = ['Space', 'Enter', 'ArrowUp', 'KeyW'];
    this.shootKeys = ['KeyX', 'KeyZ', 'ShiftLeft', 'ShiftRight'];
    
    // Bind event handlers
    this._keyHandler = (e) => this._handleKeyPress(e);
    this._clickHandler = (e) => this._handleClick(e);
    this._touchHandler = (e) => this._handleTouch(e);
    this._rightClickHandler = (e) => this._handleRightClick(e);
    
    this._init();
  }
  
  /**
   * Initialize input listeners
   */
  _init() {
    document.addEventListener('keydown', this._keyHandler);
    this.canvas.addEventListener('click', this._clickHandler);
    this.canvas.addEventListener('touchstart', this._touchHandler);
    this.canvas.addEventListener('contextmenu', this._rightClickHandler);
  }
  
  /**
   * Handle keyboard input
   */
  _handleKeyPress(event) {
    if (this.validKeys.includes(event.code)) {
      event.preventDefault();
      this.eventBus.emit('player:jump');
    } else if (this.shootKeys.includes(event.code)) {
      event.preventDefault();
      this.eventBus.emit('player:shoot');
    }
  }
  
  /**
   * Handle mouse click
   */
  _handleClick(event) {
    event.preventDefault();
    this.eventBus.emit('player:jump');
  }
  
  /**
   * Handle right click (shoot)
   */
  _handleRightClick(event) {
    event.preventDefault();
    this.eventBus.emit('player:shoot');
  }
  
  /**
   * Handle touch input
   */
  _handleTouch(event) {
    event.preventDefault();
    this.eventBus.emit('player:jump');
  }
  
  /**
   * Cleanup event listeners
   */
  destroy() {
    document.removeEventListener('keydown', this._keyHandler);
    this.canvas.removeEventListener('click', this._clickHandler);
    this.canvas.removeEventListener('touchstart', this._touchHandler);
    this.canvas.removeEventListener('contextmenu', this._rightClickHandler);
  }
}
