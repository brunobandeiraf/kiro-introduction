/**
 * Configuration Loader
 * Loads game configuration from JSON file
 */

/**
 * Load game configuration
 * @returns {Promise<Object>} Game configuration object
 */
export async function loadConfig() {
  try {
    const response = await fetch('game-config.json');
    
    if (!response.ok) {
      throw new Error(`Failed to load config: ${response.statusText}`);
    }
    
    const config = await response.json();
    
    // Validate required fields
    if (!config.canvas || !config.ghosty || !config.pipes) {
      throw new Error('Invalid config: missing required fields');
    }
    
    console.log('Configuration loaded successfully');
    return config;
  } catch (error) {
    console.error('Failed to load configuration:', error);
    
    // Return default configuration as fallback
    return getDefaultConfig();
  }
}

/**
 * Get default configuration
 * @returns {Object} Default game configuration
 */
export function getDefaultConfig() {
  return {
    canvas: {
      width: 800,
      height: 600,
    },
    ghosty: {
      x: 100,
      width: 40,
      height: 40,
      radius: 12,
      gravity: 800,
      jumpVelocity: -300,
      maxFallSpeed: 600,
      rotationSpeed: 0.1,
      maxRotation: Math.PI / 4,
    },
    pipes: {
      width: 80,
      speed: 120,
      gapSize: 140,
      spacing: 350,
      minHeight: 50,
      poolSize: 10,
    },
    colors: {
      background: '#87CEEB',
      pipe: '#228B22',
      pipeBorder: '#006400',
    },
  };
}
