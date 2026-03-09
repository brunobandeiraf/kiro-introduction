# UI Mockups and Interface Design

## Overview

This document defines the user interface layouts and visual designs for Flappy Kiro, including the main menu, in-game HUD, and game over screen. The design follows a retro aesthetic with clear, readable text and simple, intuitive controls.

## Design Principles

- **Clarity**: All text and UI elements must be easily readable
- **Simplicity**: Minimal UI that doesn't distract from gameplay
- **Retro Aesthetic**: Pixel-style fonts, simple colors, classic game feel
- **Responsiveness**: UI adapts to canvas size (800x600px)
- **Accessibility**: High contrast, clear visual hierarchy

## Color Palette

```javascript
const UI_COLORS = {
  background: '#87CEEB',      // Sky blue
  text: '#FFFFFF',            // White
  textShadow: '#000000',      // Black
  textHighlight: '#FFD700',   // Gold (for high scores)
  buttonBg: '#228B22',        // Forest green
  buttonBorder: '#006400',    // Dark green
  buttonHover: '#32CD32'      // Lime green
};
```

## Typography

### Font Specifications
- **Primary Font**: Monospace or pixel-style font (e.g., "Press Start 2P", "Courier New")
- **Fallback**: `monospace, sans-serif`
- **Title Size**: 48px
- **Subtitle Size**: 24px
- **Body Text**: 18px
- **Score Display**: 36px (bold)

### Text Rendering
```javascript
// Text with shadow for readability
function drawText(ctx, text, x, y, size, color = '#FFFFFF') {
  ctx.font = `${size}px monospace`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  
  // Shadow
  ctx.fillStyle = '#000000';
  ctx.fillText(text, x + 2, y + 2);
  
  // Main text
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}
```

## Screen Layouts

### 1. Main Menu Screen

**State**: `gameState === "menu"`

**Layout**:
```
┌────────────────────────────────────────┐
│                                        │
│                                        │
│           FLAPPY KIRO                  │  ← Title (48px, centered)
│                                        │
│              [Ghosty]                  │  ← Animated Ghosty sprite
│           (idle animation)             │
│                                        │
│                                        │
│        Click to Start                  │  ← Instruction (24px)
│                                        │
│                                        │
│      High Score: 42                    │  ← High score (18px, gold)
│                                        │
│                                        │
└────────────────────────────────────────┘
```

**Element Positions** (800x600 canvas):
- Title: (400, 150) - "FLAPPY KIRO"
- Ghosty: (400, 280) - Centered, idle animation
- Instruction: (400, 380) - "Click to Start" or "Press SPACE"
- High Score: (400, 480) - "High Score: X"

**Visual Details**:
- Title text: White with black shadow, 48px
- Ghosty: Centered, playing idle animation, gently bobbing
- Instruction text: White, 24px, subtle pulse animation (optional)
- High score: Gold color (#FFD700), 18px

**Interaction**:
- Click anywhere or press SPACE to start
- Ghosty bobs up and down slowly (sine wave motion)
- Optional: Instruction text pulses/blinks

**Animation**:
```javascript
// Ghosty bobbing animation
const bobOffset = Math.sin(time * 0.002) * 10; // ±10px vertical movement
ghosty.y = 280 + bobOffset;
```

### 2. In-Game HUD

**State**: `gameState === "playing"`

**Layout**:
```
┌────────────────────────────────────────┐
│                                        │
│  Score: 5                              │  ← Current score (top-left)
│                                        │
│                                        │
│                                        │
│         [Gameplay Area]                │
│                                        │
│                                        │
│                                        │
│                                        │
│                                        │
└────────────────────────────────────────┘
```

**Element Positions**:
- Current Score: (80, 40) - Top-left corner
- Alternative: Center-top (400, 40) for more prominence

**Visual Details**:
- Score text: White with black shadow, 36px, bold
- Format: "Score: X" or just "X" (minimalist)
- Updates immediately when passing pipes
- Optional: Brief scale animation on score increment

**Score Increment Animation** (optional):
```javascript
// Scale up briefly when score increases
if (scoreJustIncreased) {
  const scale = 1 + Math.max(0, 0.3 - (timeSinceIncrease * 0.003));
  ctx.scale(scale, scale);
  drawText(ctx, score, x, y, 36);
  ctx.scale(1/scale, 1/scale);
}
```

**Minimal Design**:
- No other UI elements during gameplay
- Clean, unobstructed view of game area
- Score is only persistent UI element

### 3. Game Over Screen

**State**: `gameState === "game_over"`

**Layout**:
```
┌────────────────────────────────────────┐
│                                        │
│                                        │
│           GAME OVER                    │  ← Title (48px)
│                                        │
│                                        │
│         Final Score: 5                 │  ← Final score (36px)
│         High Score: 42                 │  ← High score (24px, gold)
│                                        │
│                                        │
│        Click to Restart                │  ← Instruction (24px)
│                                        │
│                                        │
│                                        │
└────────────────────────────────────────┘
```

**Element Positions** (800x600 canvas):
- Title: (400, 180) - "GAME OVER"
- Final Score: (400, 280) - "Final Score: X"
- High Score: (400, 340) - "High Score: X"
- Restart Instruction: (400, 420) - "Click to Restart"

**Visual Details**:
- Title: White with black shadow, 48px
- Final Score: White, 36px, bold
- High Score: Gold (#FFD700), 24px
- New high score indicator: "NEW HIGH SCORE!" in gold, 28px
- Restart instruction: White, 24px

**Special Case - New High Score**:
```
┌────────────────────────────────────────┐
│                                        │
│           GAME OVER                    │
│                                        │
│        NEW HIGH SCORE!                 │  ← Gold, 28px, animated
│                                        │
│              42                        │  ← Score (48px, gold)
│                                        │
│                                        │
│        Click to Restart                │
│                                        │
└────────────────────────────────────────┘
```

**Interaction**:
- Click anywhere or press SPACE to restart
- Resets game state and returns to playing
- Optional: Brief fade-in animation

**Animation** (optional):
- Title slides in from top
- Scores fade in sequentially
- New high score text pulses/glows

## Responsive Design

### Canvas Scaling
The game uses a fixed 800x600 canvas that scales to fit the browser window while maintaining aspect ratio.

```javascript
// Scale canvas to fit window
function scaleCanvas() {
  const windowRatio = window.innerWidth / window.innerHeight;
  const gameRatio = 800 / 600;
  
  if (windowRatio > gameRatio) {
    // Window is wider - fit to height
    canvas.style.height = '100vh';
    canvas.style.width = 'auto';
  } else {
    // Window is taller - fit to width
    canvas.style.width = '100vw';
    canvas.style.height = 'auto';
  }
}
```

### Mobile Considerations
- Touch input works same as click
- Larger touch targets (entire screen is clickable)
- Text remains readable on small screens
- No hover states (not applicable on mobile)

## UI State Machine

```javascript
const UI_STATES = {
  MENU: 'menu',
  PLAYING: 'playing',
  GAME_OVER: 'game_over'
};

function renderUI(state) {
  switch(state) {
    case UI_STATES.MENU:
      renderMainMenu();
      break;
    case UI_STATES.PLAYING:
      renderInGameHUD();
      break;
    case UI_STATES.GAME_OVER:
      renderGameOverScreen();
      break;
  }
}
```

## Rendering Implementation

### Main Menu Rendering
```javascript
function renderMainMenu(ctx, highScore, ghosty, time) {
  // Title
  drawText(ctx, 'FLAPPY KIRO', 400, 150, 48);
  
  // Animated Ghosty
  const bobOffset = Math.sin(time * 0.002) * 10;
  ghosty.y = 280 + bobOffset;
  ghosty.render(ctx);
  
  // Instructions
  drawText(ctx, 'Click to Start', 400, 380, 24);
  
  // High Score
  drawText(ctx, `High Score: ${highScore}`, 400, 480, 18, '#FFD700');
}
```

### In-Game HUD Rendering
```javascript
function renderInGameHUD(ctx, score) {
  // Score display (top-left)
  ctx.font = 'bold 36px monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  
  // Shadow
  ctx.fillStyle = '#000000';
  ctx.fillText(`${score}`, 42, 42);
  
  // Main text
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(`${score}`, 40, 40);
}
```

### Game Over Screen Rendering
```javascript
function renderGameOverScreen(ctx, finalScore, highScore, isNewHighScore) {
  // Title
  drawText(ctx, 'GAME OVER', 400, 180, 48);
  
  if (isNewHighScore) {
    // New high score celebration
    drawText(ctx, 'NEW HIGH SCORE!', 400, 250, 28, '#FFD700');
    drawText(ctx, `${finalScore}`, 400, 310, 48, '#FFD700');
  } else {
    // Regular score display
    drawText(ctx, `Final Score: ${finalScore}`, 400, 280, 36);
    drawText(ctx, `High Score: ${highScore}`, 400, 340, 24, '#FFD700');
  }
  
  // Restart instruction
  drawText(ctx, 'Click to Restart', 400, 420, 24);
}
```

## Visual Effects (Optional Enhancements)

### Text Pulse Animation
```javascript
function drawPulsingText(ctx, text, x, y, size, time) {
  const alpha = 0.7 + Math.sin(time * 0.003) * 0.3; // 0.4 to 1.0
  ctx.globalAlpha = alpha;
  drawText(ctx, text, x, y, size);
  ctx.globalAlpha = 1.0;
}
```

### Score Increment Flash
```javascript
function drawScoreWithFlash(ctx, score, x, y, timeSinceIncrement) {
  if (timeSinceIncrement < 300) {
    // Flash gold briefly
    const t = timeSinceIncrement / 300;
    const color = lerpColor('#FFD700', '#FFFFFF', t);
    drawText(ctx, score, x, y, 36, color);
  } else {
    drawText(ctx, score, x, y, 36);
  }
}
```

### Screen Transitions
```javascript
function fadeIn(ctx, progress) {
  ctx.globalAlpha = progress; // 0 to 1
  // Render UI
  ctx.globalAlpha = 1.0;
}

function fadeOut(ctx, progress) {
  ctx.globalAlpha = 1 - progress; // 1 to 0
  // Render UI
  ctx.globalAlpha = 1.0;
}
```

## Accessibility Features

### High Contrast Mode
- Ensure text has sufficient contrast ratio (4.5:1 minimum)
- White text on sky blue background meets WCAG AA standards
- Black shadow provides additional contrast

### Text Readability
- Minimum font size: 18px
- Clear, simple fonts (monospace)
- No decorative fonts that reduce readability
- Adequate spacing between UI elements

### Visual Indicators
- Clear state transitions (menu → playing → game over)
- Score updates are immediate and visible
- High score is highlighted in distinct color

### Keyboard Navigation
- SPACE key works same as click
- ENTER key can also trigger actions
- No mouse-only interactions

## Testing Checklist

### Visual Tests
- [ ] All text is readable on background
- [ ] Text shadows provide adequate contrast
- [ ] UI elements are properly aligned
- [ ] Scores display correctly (no overflow)
- [ ] High score persists across sessions

### Interaction Tests
- [ ] Click anywhere starts game from menu
- [ ] Click anywhere restarts from game over
- [ ] SPACE key works as alternative input
- [ ] Touch input works on mobile devices
- [ ] No UI elements block gameplay

### State Transition Tests
- [ ] Menu → Playing transition is smooth
- [ ] Playing → Game Over transition is clear
- [ ] Game Over → Playing reset works correctly
- [ ] High score updates correctly

### Responsive Tests
- [ ] UI scales properly on different screen sizes
- [ ] Text remains readable when scaled
- [ ] Layout maintains proportions
- [ ] Mobile portrait and landscape modes work

## Asset Requirements

### Fonts
- **Option 1**: Use system monospace font (no external assets)
- **Option 2**: Include pixel font (e.g., Press Start 2P) via Google Fonts
- **Option 3**: Embed custom pixel font file

### Font Loading (if using custom font)
```html
<link href="https://fonts.googleapis.com/css2?family=Press+Start+2P&display=swap" rel="stylesheet">
```

```css
canvas {
  font-family: 'Press Start 2P', monospace;
}
```

### No Additional Image Assets
- All UI is rendered using canvas text and shapes
- No button images or UI sprites needed
- Minimal asset footprint

## Implementation Priority

1. **High Priority**: In-game HUD (score display)
2. **High Priority**: Game over screen (final score, restart)
3. **Medium Priority**: Main menu (title, instructions)
4. **Low Priority**: Visual effects (animations, transitions)

## Future Enhancements

### Optional Features
- Settings menu (volume control, difficulty)
- Pause screen
- Tutorial/help screen
- Leaderboard display
- Achievement notifications
- Particle effects on score increment
- Screen shake on collision
- Smooth transitions between states

### Advanced UI
- Button hover effects (desktop)
- Touch feedback animations (mobile)
- Customizable themes
- Multiple language support
- Accessibility options menu

## Reference Screenshot

The existing `img/example-ui.png` provides visual reference for the desired aesthetic. Key elements to match:
- Retro pixel art style
- Simple, clean layout
- Clear score display
- Minimal distractions during gameplay
