# Audio Assets Specification

## Overview

This document defines the sound design specifications for Flappy Kiro, including audio file requirements, playback behavior, and implementation guidelines. The game uses minimal, retro-style sound effects to enhance gameplay without overwhelming the player.

## Sound Effects Inventory

### 1. Flap Sound (Jump)
**Trigger**: When player presses jump input (space, click, or tap)

**Audio Characteristics**:
- **Type**: Short whoosh/wing flap
- **Duration**: 0.1 seconds (100ms)
- **Frequency Range**: 800-2000 Hz
- **Volume**: Medium (0.6-0.7 normalized)
- **Envelope**: Quick attack (5ms), short sustain, fast decay
- **Character**: Light, airy, uplifting

**Design Notes**:
- Should feel responsive and immediate
- Slight pitch variation on each play (+/- 5%) for variety
- Clean, crisp sound without harsh frequencies
- Retro/8-bit style optional but not required

**File Mapping**:
- **Current Asset**: `assets/jump.wav`
- **Format**: WAV or MP3
- **Sample Rate**: 44.1 kHz recommended
- **Bit Depth**: 16-bit minimum

**Playback Behavior**:
- Interrupt previous flap sound if still playing
- No delay between input and sound
- Play only in "playing" game state
- Mute if audio disabled by user

### 2. Score Sound (Point Earned)
**Trigger**: When Ghosty successfully passes through a pipe gap

**Audio Characteristics**:
- **Type**: Pleasant chime/bell tone
- **Duration**: 0.2 seconds (200ms)
- **Frequency Range**: 1000-3000 Hz
- **Volume**: Medium-high (0.7-0.8 normalized)
- **Envelope**: Instant attack, sustained tone, gentle decay
- **Character**: Rewarding, positive, clear

**Design Notes**:
- Should feel satisfying and encouraging
- Bright, cheerful tone that stands out from background
- Slight reverb/echo for richness (optional)
- Musical note (C6 or E6 recommended)

**File Requirements**:
- **New Asset**: `assets/score.wav` (to be created)
- **Format**: WAV or MP3
- **Sample Rate**: 44.1 kHz recommended
- **Bit Depth**: 16-bit minimum

**Playback Behavior**:
- Allow sound to complete (don't interrupt)
- Queue if multiple scores happen rapidly
- Play only in "playing" game state
- Visual feedback should sync with audio

### 3. Collision Sound (Game Over)
**Trigger**: When Ghosty collides with pipe, ground, or ceiling

**Audio Characteristics**:
- **Type**: Soft thud/impact
- **Duration**: 0.3 seconds (300ms)
- **Frequency Range**: 200-800 Hz (lower frequencies)
- **Volume**: Medium (0.6-0.7 normalized)
- **Envelope**: Sharp attack (10ms), quick decay with tail
- **Character**: Gentle, not harsh or jarring

**Design Notes**:
- Should indicate failure without being punishing
- Muted, dampened quality (not sharp or painful)
- Slight bass emphasis for impact feel
- Avoid overly dramatic or loud sounds

**File Mapping**:
- **Current Asset**: `assets/game_over.wav`
- **Format**: WAV or MP3
- **Sample Rate**: 44.1 kHz recommended
- **Bit Depth**: 16-bit minimum

**Playback Behavior**:
- Play immediately on collision detection
- Interrupt any playing flap sounds
- Allow sound to complete before showing game over screen
- Trigger death animation simultaneously

## Audio System Architecture

### AudioManager Class

```javascript
class AudioManager {
  constructor() {
    this.sounds = {};
    this.enabled = true;
    this.volume = 1.0;
  }
  
  async loadSounds() {
    try {
      this.sounds.flap = await this.loadSound('assets/jump.wav');
      this.sounds.score = await this.loadSound('assets/score.wav');
      this.sounds.collision = await this.loadSound('assets/game_over.wav');
    } catch (error) {
      console.warn('Audio loading failed:', error);
      this.enabled = false;
    }
  }
  
  loadSound(path) {
    return new Promise((resolve, reject) => {
      const audio = new Audio(path);
      audio.addEventListener('canplaythrough', () => resolve(audio));
      audio.addEventListener('error', reject);
    });
  }
  
  playFlap() {
    if (!this.enabled) return;
    const sound = this.sounds.flap.cloneNode();
    sound.volume = 0.6 * this.volume;
    sound.play().catch(e => console.warn('Flap sound failed:', e));
  }
  
  playScore() {
    if (!this.enabled) return;
    const sound = this.sounds.score.cloneNode();
    sound.volume = 0.7 * this.volume;
    sound.play().catch(e => console.warn('Score sound failed:', e));
  }
  
  playCollision() {
    if (!this.enabled) return;
    const sound = this.sounds.collision.cloneNode();
    sound.volume = 0.6 * this.volume;
    sound.play().catch(e => console.warn('Collision sound failed:', e));
  }
  
  setVolume(volume) {
    this.volume = Math.max(0, Math.min(1, volume));
  }
  
  mute() {
    this.enabled = false;
  }
  
  unmute() {
    this.enabled = true;
  }
}
```

## File Format Specifications

### Recommended Format: WAV
- **Advantages**: No compression artifacts, consistent playback
- **Sample Rate**: 44.1 kHz (CD quality)
- **Bit Depth**: 16-bit
- **Channels**: Mono (sufficient for game SFX)
- **File Size**: ~50-100 KB per sound

### Alternative Format: MP3
- **Advantages**: Smaller file size, broad browser support
- **Bitrate**: 128 kbps minimum, 192 kbps recommended
- **Channels**: Mono
- **File Size**: ~10-30 KB per sound

### Format Comparison
| Format | Quality | Size | Compatibility | Recommended |
|--------|---------|------|---------------|-------------|
| WAV    | Excellent | Large | Universal | Yes |
| MP3    | Good | Small | Universal | Alternative |
| OGG    | Excellent | Small | Good | Optional |

## Browser Compatibility

### Web Audio API Support
- Chrome/Edge: Full support
- Firefox: Full support
- Safari: Full support (with user interaction requirement)
- Mobile browsers: Requires user interaction to enable audio

### Autoplay Restrictions
- Audio cannot play until user interacts with page
- First sound should play after user clicks/taps to start game
- Show audio icon/indicator if audio is blocked

### Fallback Strategy
```javascript
// Detect audio support
const audioSupported = !!(window.Audio || window.webkitAudioContext);

if (!audioSupported) {
  console.warn('Audio not supported in this browser');
  audioManager.enabled = false;
}
```

## Performance Considerations

### Audio Loading
- Load all sounds during initialization/loading screen
- Use async/await to prevent blocking game start
- Provide loading progress indicator
- Cache loaded audio elements

### Playback Optimization
- Use `cloneNode()` to play same sound multiple times simultaneously
- Avoid creating new Audio objects during gameplay
- Limit concurrent sound instances (max 3-5)
- Clean up completed audio nodes

### Memory Management
- Keep audio elements in memory (don't reload)
- Total audio memory: ~200-300 KB (minimal)
- No need for audio pooling (files are small)

## Sound Design Guidelines

### Retro Aesthetic
- Simple waveforms (square, triangle, sine)
- Minimal effects processing
- Short, punchy sounds
- Clear frequency separation between sounds

### Volume Balance
- Flap: 60% (frequent, shouldn't be overwhelming)
- Score: 70% (rewarding, should stand out)
- Collision: 60% (noticeable but not jarring)

### Frequency Separation
- Flap: Mid-high frequencies (800-2000 Hz)
- Score: High frequencies (1000-3000 Hz)
- Collision: Low-mid frequencies (200-800 Hz)

This ensures sounds don't mask each other when played simultaneously.

## Testing Checklist

### Functional Tests
- [ ] All sounds load successfully
- [ ] Flap sound plays on jump input
- [ ] Score sound plays when passing pipes
- [ ] Collision sound plays on game over
- [ ] Sounds respect mute/unmute state
- [ ] Volume control works correctly

### Browser Tests
- [ ] Chrome/Edge: All sounds work
- [ ] Firefox: All sounds work
- [ ] Safari: Sounds work after user interaction
- [ ] Mobile Chrome: Sounds work after user interaction
- [ ] Mobile Safari: Sounds work after user interaction

### Edge Cases
- [ ] Audio gracefully degrades if files missing
- [ ] Game continues if audio fails to load
- [ ] No errors in console if audio blocked
- [ ] Multiple rapid jumps don't cause audio glitches
- [ ] Sounds don't play in menu/game over states (except collision)

### Performance Tests
- [ ] No audio-related frame drops
- [ ] Memory usage remains stable
- [ ] No audio lag or delay
- [ ] Sounds sync with visual events

## Asset Creation Tools

### Recommended Tools
- **Audacity**: Free, open-source audio editor
- **BFXR**: Browser-based retro sound effect generator
- **ChipTone**: 8-bit sound effect generator
- **LMMS**: Free music production software

### Generation Tips
1. **Flap Sound**: Use white noise with bandpass filter, quick envelope
2. **Score Sound**: Use sine wave at C6 (1046 Hz) or E6 (1318 Hz)
3. **Collision Sound**: Use low-frequency sine/triangle wave with quick decay

## Implementation Priority

1. **High Priority**: Flap sound (core gameplay feedback)
2. **High Priority**: Collision sound (game over indication)
3. **Medium Priority**: Score sound (positive reinforcement)
4. **Low Priority**: Background music (optional, not in current spec)

## Future Enhancements

### Optional Features
- Background music (looping, mutable separately)
- Menu navigation sounds
- High score celebration sound
- Difficulty-based sound variations
- User-selectable sound packs
- Spatial audio (3D positioning)

### Accessibility
- Visual indicators for sound events (for hearing-impaired players)
- Configurable volume levels per sound type
- Option to disable specific sounds
- Haptic feedback as audio alternative (mobile)

## Asset Status

### Existing Assets
- ✅ `assets/jump.wav` - Flap sound (verify duration and quality)
- ✅ `assets/game_over.wav` - Collision sound (verify duration and quality)

### Required Assets
- ❌ `assets/score.wav` - Score sound (needs to be created)

### Next Steps
1. Audit existing audio files for quality and duration
2. Create score sound effect
3. Implement AudioManager class
4. Test audio playback across browsers
5. Add volume controls and mute functionality
