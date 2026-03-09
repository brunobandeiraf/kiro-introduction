/**
 * StateManager Class
 * Manages game state transitions with validation
 */

const GameState = {
  MENU: 'menu',
  PLAYING: 'playing',
  PAUSED: 'paused',
  GAME_OVER: 'game_over',
};

const GameStateMetadata = {
  [GameState.MENU]: {
    allowsInput: true,
    updatesPhysics: false,
    showsScore: false,
    showsInstructions: true,
  },
  [GameState.PLAYING]: {
    allowsInput: true,
    updatesPhysics: true,
    showsScore: true,
    showsInstructions: false,
  },
  [GameState.PAUSED]: {
    allowsInput: true,
    updatesPhysics: false,
    showsScore: true,
    showsInstructions: false,
  },
  [GameState.GAME_OVER]: {
    allowsInput: true,
    updatesPhysics: false,
    showsScore: true,
    showsInstructions: true,
  },
};

export class StateManager {
  constructor(eventBus) {
    this.eventBus = eventBus;
    this.currentState = GameState.MENU;
    this.previousState = null;
    this.stateHistory = [];
  }
  
  /**
   * Set new game state with validation
   * @param {string} newState - New state to transition to
   */
  setState(newState) {
    if (this.currentState === newState) return;
    
    // Validate transition
    if (!this._isValidTransition(this.currentState, newState)) {
      console.warn(`Invalid state transition: ${this.currentState} -> ${newState}`);
      return;
    }
    
    // Store history
    this.stateHistory.push({
      from: this.currentState,
      to: newState,
      timestamp: performance.now(),
    });
    
    // Update state
    this.previousState = this.currentState;
    this.currentState = newState;
    
    // Emit event
    this.eventBus.emit('state:changed', {
      from: this.previousState,
      to: this.currentState,
    });
  }
  
  /**
   * Validate state transition
   * @param {string} from - Current state
   * @param {string} to - Target state
   * @returns {boolean} True if transition is valid
   */
  _isValidTransition(from, to) {
    const validTransitions = {
      [GameState.MENU]: [GameState.PLAYING],
      [GameState.PLAYING]: [GameState.PAUSED, GameState.GAME_OVER],
      [GameState.PAUSED]: [GameState.PLAYING, GameState.MENU],
      [GameState.GAME_OVER]: [GameState.PLAYING, GameState.MENU],
    };
    
    return validTransitions[from]?.includes(to) ?? false;
  }
  
  /**
   * Get current state
   * @returns {string} Current state
   */
  getState() {
    return this.currentState;
  }
  
  /**
   * Check if in specific state
   * @param {string} state - State to check
   * @returns {boolean} True if in specified state
   */
  isState(state) {
    return this.currentState === state;
  }
  
  /**
   * Get metadata for current state
   * @returns {Object} State metadata
   */
  getMetadata() {
    return GameStateMetadata[this.currentState];
  }
  
  /**
   * Get previous state
   * @returns {string|null} Previous state
   */
  getPreviousState() {
    return this.previousState;
  }
  
  /**
   * Get state history
   * @returns {Array} Array of state transitions
   */
  getHistory() {
    return [...this.stateHistory];
  }
  
  /**
   * Clear state history
   */
  clearHistory() {
    this.stateHistory = [];
  }
}

export { GameState };
