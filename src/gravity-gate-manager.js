/**
 * GravityGateManager Class
 * Manages spawning and tracking of gravity gates
 */

import { GravityGate } from './gravity-gate.js';

export class GravityGateManager {
  constructor(eventBus, config) {
    this.eventBus = eventBus;
    this.config = config;
    this.activeGates = [];
    this.gatePool = [];
    this.poolSize = 3;
    
    // Spawn timing (gates appear less frequently than pipes)
    this.timeSinceLastGate = 0;
    this.minSpawnInterval = 15000; // 15 seconds minimum
    this.maxSpawnInterval = 25000; // 25 seconds maximum
    this.nextSpawnTime = this._getRandomSpawnTime();
    
    this._initPool();
  }
  
  _initPool() {
    for (let i = 0; i < this.poolSize; i++) {
      this.gatePool.push(new GravityGate(0, 0, this.config));
    }
  }
  
  _getRandomSpawnTime() {
    return this.minSpawnInterval + 
           Math.random() * (this.maxSpawnInterval - this.minSpawnInterval);
  }
  
  _getGateFromPool() {
    if (this.gatePool.length > 0) {
      return this.gatePool.pop();
    }
    return new GravityGate(0, 0, this.config);
  }
  
  _returnGateToPool(gate) {
    if (this.gatePool.length < this.poolSize) {
      this.gatePool.push(gate);
    }
  }
  
  _spawnGate() {
    const gate = this._getGateFromPool();
    gate.reset(this.config.canvas.width);
    this.activeGates.push(gate);
    this.eventBus.emit('gravity-gate:spawned', gate);
  }
  
  update(deltaTime) {
    // Spawn new gates
    this.timeSinceLastGate += deltaTime;
    
    if (this.timeSinceLastGate >= this.nextSpawnTime) {
      this._spawnGate();
      this.timeSinceLastGate = 0;
      this.nextSpawnTime = this._getRandomSpawnTime();
    }
    
    // Update active gates
    for (let i = this.activeGates.length - 1; i >= 0; i--) {
      const gate = this.activeGates[i];
      gate.update(deltaTime);
      
      if (gate.isOffScreen()) {
        this.activeGates.splice(i, 1);
        this._returnGateToPool(gate);
      }
    }
  }
  
  checkActivation(ghosty) {
    for (const gate of this.activeGates) {
      if (gate.checkActivation(ghosty)) {
        this.eventBus.emit('gravity-gate:activated');
        return true;
      }
    }
    return false;
  }
  
  render(ctx) {
    for (const gate of this.activeGates) {
      gate.render(ctx);
    }
  }
  
  reset() {
    for (const gate of this.activeGates) {
      this._returnGateToPool(gate);
    }
    this.activeGates = [];
    this.timeSinceLastGate = 0;
    this.nextSpawnTime = this._getRandomSpawnTime();
  }
}
