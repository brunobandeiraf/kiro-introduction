/**
 * AudioManager Class
 * Loads and plays sound effects with event integration
 */

export class AudioManager {
  constructor(eventBus) {
    this.eventBus = eventBus;
    this.sounds = {};
    this.enabled = true;
    this.volume = 1.0;
    
    this._setupEventListeners();
  }
  
  /**
   * Setup event listeners for game events
   */
  _setupEventListeners() {
    this.eventBus.on('player:jump', () => this.playJump());
    this.eventBus.on('score:increased', () => this.playScore());
    this.eventBus.on('player:collision', () => this.playCollision());
  }
  
  /**
   * Load all sound effects
   */
  async loadSounds() {
    try {
      const soundPaths = {
        jump: 'assets/jump.wav',
        score: 'assets/score.wav',
        collision: 'assets/game_over.wav',
      };
      
      const loadPromises = Object.entries(soundPaths).map(
        ([name, path]) => this._loadSound(name, path)
      );
      
      await Promise.all(loadPromises);
      this.enabled = true;
      this.eventBus.emit('audio:loaded');
      
      console.log('Audio loaded successfully');
    } catch (error) {
      console.warn('Audio loading failed, continuing without sound:', error);
      this.enabled = false;
    }
  }
  
  /**
   * Load single sound file
   */
  _loadSound(name, path) {
    return new Promise((resolve, reject) => {
      const audio = new Audio();
      
      audio.addEventListener('canplaythrough', () => {
        this.sounds[name] = audio;
        resolve();
      }, { once: true });
      
      audio.addEventListener('error', (error) => {
        console.warn(`Failed to load sound: ${path}`, error);
        reject(error);
      });
      
      audio.src = path;
      audio.load();
    });
  }
  
  /**
   * Play jump sound
   */
  playJump() {
    this._playSound('jump', 0.6);
  }
  
  /**
   * Play score sound
   */
  playScore() {
    this._playSound('score', 0.7);
  }
  
  /**
   * Play collision sound
   */
  playCollision() {
    this._playSound('collision', 0.6);
  }
  
  /**
   * Play sound with volume
   */
  _playSound(name, volumeMultiplier = 1.0) {
    if (!this.enabled || !this.sounds[name]) return;
    
    try {
      // Clone node to allow simultaneous playback
      const sound = this.sounds[name].cloneNode();
      sound.volume = this.volume * volumeMultiplier;
      
      sound.play().catch(error => {
        console.warn(`Failed to play sound: ${name}`, error);
      });
    } catch (error) {
      console.warn(`Error playing sound: ${name}`, error);
    }
  }
  
  /**
   * Set master volume
   * @param {number} volume - Volume level (0.0 to 1.0)
   */
  setVolume(volume) {
    this.volume = Math.max(0, Math.min(1, volume));
  }
  
  /**
   * Enable audio
   */
  enable() {
    this.enabled = true;
    this.eventBus.emit('audio:enabled');
  }
  
  /**
   * Disable audio
   */
  disable() {
    this.enabled = false;
    this.eventBus.emit('audio:disabled');
  }
  
  /**
   * Toggle audio on/off
   */
  toggle() {
    if (this.enabled) {
      this.disable();
    } else {
      this.enable();
    }
  }
  
  /**
   * Check if audio is enabled
   */
  isEnabled() {
    return this.enabled;
  }
  
  /**
   * Cleanup
   */
  destroy() {
    // Stop all sounds
    Object.values(this.sounds).forEach(sound => {
      sound.pause();
      sound.currentTime = 0;
    });
    
    this.sounds = {};
  }
}
