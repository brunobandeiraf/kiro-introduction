/**
 * ScoreManager Class
 * Manages score tracking, high score persistence, and statistics
 */

export class ScoreManager {
  constructor(eventBus) {
    this.eventBus = eventBus;
    
    // Current game score
    this.currentScore = 0;
    
    // Persistent scores
    this.highScore = this._loadHighScore();
    this.sessionBest = 0;
    
    // Statistics
    this.totalGames = this._loadTotalGames();
    this.totalScore = this._loadTotalScore();
    
    // Storage keys
    this.storageKeys = {
      highScore: 'flappyKiro_highScore',
      totalGames: 'flappyKiro_totalGames',
      totalScore: 'flappyKiro_totalScore',
    };
  }
  
  /**
   * Increment current score by one point
   */
  incrementScore() {
    this.currentScore++;
    this.totalScore++;
    
    // Check for new high score
    const isNewHigh = this.currentScore > this.highScore;
    
    // Emit score increased event
    this.eventBus.emit('score:increased', {
      score: this.currentScore,
      isNewHigh,
    });
    
    // Update high score
    if (isNewHigh) {
      this.highScore = this.currentScore;
      this._saveHighScore();
      this.eventBus.emit('highscore:updated', this.highScore);
    }
    
    // Update session best
    if (this.currentScore > this.sessionBest) {
      this.sessionBest = this.currentScore;
    }
    
    // Save total score
    this._saveTotalScore();
    
    // Check milestones
    this._checkMilestone(this.currentScore);
  }
  
  /**
   * Reset current score to zero
   */
  reset() {
    this.currentScore = 0;
  }
  
  /**
   * End current game and update statistics
   */
  endGame() {
    this.totalGames++;
    this._saveTotalGames();
  }
  
  /**
   * Get all score statistics
   */
  getStats() {
    return {
      current: this.currentScore,
      high: this.highScore,
      sessionBest: this.sessionBest,
      totalGames: this.totalGames,
      totalScore: this.totalScore,
      average: this.totalGames > 0 
        ? Math.floor(this.totalScore / this.totalGames) 
        : 0,
    };
  }
  
  /**
   * Get formatted score string
   */
  getFormattedScore(score = this.currentScore) {
    return score.toString().padStart(3, '0');
  }
  
  /**
   * Get formatted high score string
   */
  getFormattedHighScore() {
    return this.getFormattedScore(this.highScore);
  }
  
  /**
   * Check if score reached a milestone
   */
  _checkMilestone(score) {
    const milestones = [5, 10, 25, 50, 100, 250, 500];
    
    for (const milestone of milestones) {
      // Check if we just reached this milestone
      if (score === milestone) {
        this.eventBus.emit('milestone:reached', {
          milestone,
          score,
        });
        break;
      }
    }
  }
  
  /**
   * Load high score from localStorage
   */
  _loadHighScore() {
    try {
      const stored = localStorage.getItem(this.storageKeys.highScore);
      return stored ? parseInt(stored, 10) : 0;
    } catch (error) {
      console.warn('Failed to load high score:', error);
      return 0;
    }
  }
  
  /**
   * Save high score to localStorage
   */
  _saveHighScore() {
    try {
      localStorage.setItem(
        this.storageKeys.highScore,
        this.highScore.toString()
      );
    } catch (error) {
      console.warn('Failed to save high score:', error);
    }
  }
  
  /**
   * Load total games from localStorage
   */
  _loadTotalGames() {
    try {
      const stored = localStorage.getItem(this.storageKeys.totalGames);
      return stored ? parseInt(stored, 10) : 0;
    } catch (error) {
      console.warn('Failed to load total games:', error);
      return 0;
    }
  }
  
  /**
   * Save total games to localStorage
   */
  _saveTotalGames() {
    try {
      localStorage.setItem(
        this.storageKeys.totalGames,
        this.totalGames.toString()
      );
    } catch (error) {
      console.warn('Failed to save total games:', error);
    }
  }
  
  /**
   * Load total score from localStorage
   */
  _loadTotalScore() {
    try {
      const stored = localStorage.getItem(this.storageKeys.totalScore);
      return stored ? parseInt(stored, 10) : 0;
    } catch (error) {
      console.warn('Failed to load total score:', error);
      return 0;
    }
  }
  
  /**
   * Save total score to localStorage
   */
  _saveTotalScore() {
    try {
      localStorage.setItem(
        this.storageKeys.totalScore,
        this.totalScore.toString()
      );
    } catch (error) {
      console.warn('Failed to save total score:', error);
    }
  }
  
  /**
   * Clear all stored statistics
   */
  clearStats() {
    try {
      localStorage.removeItem(this.storageKeys.highScore);
      localStorage.removeItem(this.storageKeys.totalGames);
      localStorage.removeItem(this.storageKeys.totalScore);
      
      this.highScore = 0;
      this.totalGames = 0;
      this.totalScore = 0;
      this.sessionBest = 0;
      
      console.log('Statistics cleared');
    } catch (error) {
      console.warn('Failed to clear statistics:', error);
    }
  }
  
  /**
   * Export statistics as JSON
   */
  exportStats() {
    return {
      highScore: this.highScore,
      totalGames: this.totalGames,
      totalScore: this.totalScore,
      average: this.getStats().average,
      sessionBest: this.sessionBest,
      timestamp: new Date().toISOString(),
    };
  }
  
  /**
   * Import statistics from JSON
   */
  importStats(data) {
    try {
      if (data.highScore !== undefined) {
        this.highScore = data.highScore;
        this._saveHighScore();
      }
      
      if (data.totalGames !== undefined) {
        this.totalGames = data.totalGames;
        this._saveTotalGames();
      }
      
      if (data.totalScore !== undefined) {
        this.totalScore = data.totalScore;
        this._saveTotalScore();
      }
      
      console.log('Statistics imported successfully');
      return true;
    } catch (error) {
      console.error('Failed to import statistics:', error);
      return false;
    }
  }
}
