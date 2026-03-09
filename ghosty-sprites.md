# Ghosty Character Sprite Specifications

## Overview

Ghosty is the player-controlled character in Flappy Kiro. This document defines the sprite dimensions, animation states, hitbox specifications, and rendering guidelines for the character.

## Sprite Dimensions

- **Base Size**: 32x32 pixels
- **Display Size**: 40x40 pixels (scaled up 1.25x for better visibility)
- **Hitbox Radius**: 12 pixels (circular collision detection)
- **Hitbox Center**: (16, 16) relative to sprite origin

## Animation States

### Idle State
**Usage**: Menu screen, game over screen, or when velocity is near zero

**Frame Count**: 2 frames
**Frame Duration**: 200ms per frame
**Loop**: Yes (continuous)

**Frames**:
- Frame 0: Ghosty with neutral expression, slight upward tilt
- Frame 1: Ghosty with eyes slightly closed, relaxed pose

**Animation Pattern**: 0 → 1 → 0 → 1 (continuous loop)

### Flap State
**Usage**: During active gameplay when player is jumping or falling

**Frame Count**: 3 frames
**Frame Duration**: 100ms per frame
**Loop**: Yes (continuous during gameplay)

**Frames**:
- Frame 0: Ghosty with determined expression, wings/tail up
- Frame 1: Ghosty with neutral expression, wings/tail mid-position
- Frame 2: Ghosty with focused expression, wings/tail down

**Animation Pattern**: 0 → 1 → 2 → 1 → 0 (ping-pong loop)

**Rotation**: Sprite rotates based on vertical velocity
- Rising (negative velocity): Rotate up to -45° (MAX_ROTATION)
- Falling (positive velocity): Rotate down to +45° (MAX_ROTATION)
- Rotation interpolates smoothly using ROTATION_SPEED

### Death State
**Usage**: When collision is detected, plays once before game over

**Frame Count**: 4 frames
**Frame Duration**: 150ms per frame
**Loop**: No (plays once, holds on last frame)

**Frames**:
- Frame 0: Ghosty with surprised expression, eyes wide
- Frame 1: Ghosty with dizzy expression, stars/spirals
- Frame 2: Ghosty fading/transparent, tilted
- Frame 3: Ghosty fully faded, X eyes (final frame)

**Animation Pattern**: 0 → 1 → 2 → 3 (hold on frame 3)

**Special Behavior**:
- Disable rotation during death animation
- Continue falling with gravity applied
- Play game over sound on frame 0
- Transition to game over screen after animation completes

## Hitbox Specifications

### Circular Hitbox
- **Shape**: Circle (more forgiving than rectangular hitbox)
- **Radius**: 12 pixels
- **Center Point**: Sprite center (x + 16, y + 16) when using 32x32 base size
- **Center Point (scaled)**: (x + 20, y + 20) when using 40x40 display size

### Hitbox Visualization (Debug Mode)
```javascript
// Debug rendering (optional, for development)
ctx.strokeStyle = 'red';
ctx.beginPath();
ctx.arc(ghosty.x + 20, ghosty.y + 20, 12, 0, Math.PI * 2);
ctx.stroke();
```

### Collision Detection
- Use circular collision against rectangular pipe segments
- Use circular collision against ground/ceiling boundaries
- Hitbox remains constant regardless of sprite rotation
- Hitbox is smaller than sprite to provide forgiving gameplay

## Sprite Sheet Layout

### Option 1: Horizontal Strip (Recommended)
```
[Idle0][Idle1][Flap0][Flap1][Flap2][Death0][Death1][Death2][Death3]
  0      1      2      3      4       5       6       7       8
```
- Total Width: 288 pixels (9 frames × 32px)
- Total Height: 32 pixels
- Frame Index: `frameX = frameIndex * 32`

### Option 2: Grid Layout (Alternative)
```
Row 0: [Idle0][Idle1][Flap0][Flap1]
Row 1: [Flap2][Death0][Death1][Death2]
Row 2: [Death3][Empty][Empty][Empty]
```
- Total Width: 128 pixels (4 frames × 32px)
- Total Height: 96 pixels (3 rows × 32px)
- Frame Calculation: `frameX = (frameIndex % 4) * 32`, `frameY = Math.floor(frameIndex / 4) * 32`

## Rendering Guidelines

### Basic Rendering
```javascript
// Draw sprite with rotation
ctx.save();
ctx.translate(ghosty.x + ghosty.width/2, ghosty.y + ghosty.height/2);
ctx.rotate(ghosty.rotation);
ctx.drawImage(
  ghosty.sprite,
  frameX, frameY, 32, 32,  // Source rectangle
  -20, -20, 40, 40          // Destination rectangle (centered)
);
ctx.restore();
```

### Animation Frame Selection
```javascript
// Update animation frame based on elapsed time
updateAnimation(deltaTime) {
  this.frameTime += deltaTime;
  
  if (this.frameTime >= this.frameDuration) {
    this.frameTime = 0;
    this.currentFrame = (this.currentFrame + 1) % this.frameCount;
  }
}
```

### State-Based Animation
```javascript
// Select animation based on game state
getAnimationState() {
  if (this.isDead) return 'death';
  if (gameState === 'playing') return 'flap';
  return 'idle';
}
```

## Asset Requirements

### File Format
- **Format**: PNG with transparency
- **Color Depth**: 32-bit RGBA
- **Compression**: Optimized for web (use tools like TinyPNG)

### Existing Asset
- **Current File**: `assets/ghosty.png`
- **Expected Format**: Single sprite or sprite sheet
- **Fallback**: If sprite sheet not available, use single sprite with programmatic animation

### Fallback Rendering
If sprite asset fails to load:
```javascript
// Draw simple colored circle as fallback
ctx.fillStyle = '#FFFFFF';
ctx.beginPath();
ctx.arc(ghosty.x + 20, ghosty.y + 20, 16, 0, Math.PI * 2);
ctx.fill();
ctx.strokeStyle = '#000000';
ctx.lineWidth = 2;
ctx.stroke();
```

## Performance Considerations

### Sprite Caching
- Load sprite sheet once at initialization
- Cache frame coordinates to avoid recalculation
- Pre-calculate rotation matrices if needed

### Animation Optimization
- Use delta time for frame-rate independent animation
- Avoid creating new objects in animation update loop
- Reuse animation state objects

### Memory Usage
- Single sprite sheet: ~4KB (32x32 × 9 frames, optimized PNG)
- Minimal memory footprint
- No need for multiple image loads

## Implementation Checklist

- [ ] Load sprite sheet from `assets/ghosty.png`
- [ ] Implement animation state machine (idle/flap/death)
- [ ] Implement frame timing and transitions
- [ ] Add rotation based on velocity
- [ ] Implement circular hitbox (12px radius)
- [ ] Add debug visualization for hitbox (optional)
- [ ] Test all animation states and transitions
- [ ] Verify collision detection accuracy
- [ ] Implement fallback rendering for missing assets
- [ ] Optimize sprite rendering performance
