# Flappy Kiro 🎮

<div align="center">

**A feature-rich, retro-style endless scroller game built with vanilla JavaScript and HTML5 Canvas**

[![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-yellow.svg)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![HTML5](https://img.shields.io/badge/HTML5-Canvas-orange.svg)](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API)
[![License](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE.md)

[Features](#-features) • [Quick Start](#-quick-start) • [Architecture](#-architecture) • [Controls](#-controls) • [Documentation](#-documentation)

</div>

---

## 📖 Table of Contents

- [Overview](#-overview)
- [Features](#-features)
- [Quick Start](#-quick-start)
- [Architecture](#-architecture)
  - [System Overview](#system-overview)
  - [Event Flow](#event-flow)
  - [Game Loop](#game-loop)
  - [Class Relationships](#class-relationships)
- [Controls](#-controls)
- [Game Mechanics](#-game-mechanics)
- [Project Structure](#-project-structure)
- [Configuration](#-configuration)
- [Development](#-development)
- [Performance](#-performance)
- [Browser Support](#-browser-support)
- [Contributing](#-contributing)

---

## 🎯 Overview

Flappy Kiro is a modern take on the classic endless scroller genre, featuring:
- **Ghosty**, a cute ghost character navigating through pipes
- **Impossible Mode** with reversed gravity mechanics
- **Laser System** to blast holes through obstacles
- **Parallax cloud layers** for depth
- **Advanced particle effects** and visual feedback
- **Event-driven architecture** for maintainable code

---

## ✨ Features

### Core Gameplay
- 🎮 **Smooth Physics**: Frame-rate independent physics with realistic gravity
- 🎯 **Precise Collision**: Circle-rectangle collision with spatial culling
- 💾 **Score Persistence**: High scores and statistics saved to localStorage
- 🎨 **Visual Effects**: Particles, screen shake, flashes, and animations
- 🎵 **Audio System**: Sound effects with graceful degradation

### Advanced Features
- ⚡ **Impossible Mode**: Reversed gravity triggered by red gates (10s duration)
- 🔫 **Laser System**: Shoot holes in pipes (20s recharge)
- ☁️ **Parallax Clouds**: Three-layer cloud system with different speeds
- 🎭 **State Machine**: Clean game state management (menu, playing, game over)
- 🏊 **Object Pooling**: Memory-efficient pipe management

### Technical Excellence
- 📦 **ES6 Modules**: Clean, modular code organization
- 🔄 **Event-Driven**: Decoupled systems via EventBus
- ⚡ **Optimized**: 60 FPS target with performance monitoring
- 📱 **Responsive**: Keyboard, mouse, and touch input support
- 🎨 **Canvas API**: Hardware-accelerated rendering

---

## 🚀 Quick Start

### Prerequisites
- A modern web browser (Chrome, Firefox, Safari, Edge)
- A local web server (required for ES6 modules)

### Installation

1. **Clone or download** the repository

2. **Start a local web server**:

```bash
# Option 1: Python 3
python -m http.server 8000

# Option 2: Node.js
npx http-server -p 8000

# Option 3: PHP
php -S localhost:8000
```

3. **Open your browser** to `http://localhost:8000`

4. **Start playing!** Click or press Space to begin

### Alternative: VS Code Live Server

1. Install the "Live Server" extension
2. Right-click `index.html`
3. Select "Open with Live Server"

---

## 🏗️ Architecture

### System Overview

```mermaid
graph TB
    subgraph "Entry Point"
        HTML[index.html]
        Main[main.js]
    end
    
    subgraph "Core Engine"
        GE[GameEngine]
        Config[config.js]
    end
    
    subgraph "Game Systems"
        SM[StateManager]
        ScM[ScoreManager]
        PM[PipeManager]
        AM[AudioManager]
        IH[InputHandler]
    end
    
    subgraph "Special Features"
        LS[LaserSystem]
        IM[ImpossibleMode]
        GGM[GravityGateManager]
        CS[CloudSystem]
    end
    
    subgraph "Visual Effects"
        PS[ParticleSystem]
        CShake[CameraShake]
        SF[ScreenFlash]
    end
    
    subgraph "Game Entities"
        Ghosty[Ghosty]
        Pipe[Pipe]
        GG[GravityGate]
    end
    
    subgraph "Utilities"
        EB[EventBus]
        CD[CollisionDetector]
    end
    
    HTML --> Main
    Main --> Config
    Main --> GE
    
    GE --> SM
    GE --> ScM
    GE --> PM
    GE --> AM
    GE --> IH
    GE --> LS
    GE --> IM
    GE --> GGM
    GE --> CS
    GE --> PS
    GE --> CShake
    GE --> SF
    GE --> Ghosty
    
    PM --> Pipe
    GGM --> GG
    
    SM --> EB
    ScM --> EB
    AM --> EB
    IH --> EB
    LS --> EB
    IM --> EB
    GGM --> EB
    
    GE --> CD
    PM --> CD
    
    style GE fill:#ff6b6b
    style EB fill:#4ecdc4
    style Ghosty fill:#95e1d3
    style LS fill:#f38181
    style IM fill:#aa96da
```

### Event Flow

```mermaid
sequenceDiagram
    participant User
    participant InputHandler
    participant EventBus
    participant GameEngine
    participant Ghosty
    participant Systems
    
    User->>InputHandler: Press Space
    InputHandler->>EventBus: emit('player:jump')
    EventBus->>GameEngine: trigger handler
    GameEngine->>Ghosty: jump()
    GameEngine->>Systems: ParticleSystem.emit()
    GameEngine->>Systems: AudioManager.playJump()
    
    User->>InputHandler: Press X (Shoot)
    InputHandler->>EventBus: emit('player:shoot')
    EventBus->>GameEngine: trigger handler
    GameEngine->>Systems: LaserSystem.shoot()
    Systems->>EventBus: emit('laser:fired')
    EventBus->>GameEngine: trigger handler
    GameEngine->>Systems: Create holes in pipes
    GameEngine->>Systems: ParticleSystem.emit()
    
    Note over GameEngine,Systems: Collision Detection
    GameEngine->>Systems: Check collisions
    Systems->>EventBus: emit('player:collision')
    EventBus->>GameEngine: trigger handler
    GameEngine->>Systems: Screen shake, particles
    GameEngine->>Systems: StateManager.setState('game_over')
```

### Game Loop

```mermaid
flowchart TD
    Start([Game Start]) --> Init[Initialize Systems]
    Init --> RAF[requestAnimationFrame]
    
    RAF --> CalcDelta[Calculate Delta Time]
    CalcDelta --> Update[Update Phase]
    
    Update --> UpdateGhosty[Update Ghosty Physics]
    UpdateGhosty --> UpdateSystems[Update All Systems]
    UpdateSystems --> CheckState{Game State?}
    
    CheckState -->|Playing| UpdatePlaying[Update Playing Logic]
    CheckState -->|Menu| UpdateMenu[Update Menu]
    CheckState -->|Game Over| UpdateGameOver[Update Game Over]
    
    UpdatePlaying --> UpdatePipes[Update Pipes]
    UpdatePipes --> UpdateGates[Update Gravity Gates]
    UpdateGates --> CheckCollisions{Collision?}
    
    CheckCollisions -->|Yes| HandleCollision[Handle Collision]
    CheckCollisions -->|No| CheckScore[Check Score]
    
    HandleCollision --> UpdateEffects[Update Visual Effects]
    CheckScore --> UpdateEffects
    UpdateMenu --> UpdateEffects
    UpdateGameOver --> UpdateEffects
    
    UpdateEffects --> Render[Render Phase]
    
    Render --> ClearCanvas[Clear Canvas]
    ClearCanvas --> RenderBG[Render Background]
    RenderBG --> RenderClouds[Render Clouds]
    RenderClouds --> RenderGates[Render Gravity Gates]
    RenderGates --> RenderPipes[Render Pipes]
    RenderPipes --> RenderLasers[Render Lasers]
    RenderLasers --> RenderParticles[Render Particles]
    RenderParticles --> RenderGhosty[Render Ghosty]
    RenderGhosty --> RenderUI[Render UI]
    RenderUI --> RenderTimers[Render Timers]
    RenderTimers --> RenderEffects[Render Screen Effects]
    
    RenderEffects --> NextFrame{Game Running?}
    NextFrame -->|Yes| RAF
    NextFrame -->|No| End([Game End])
    
    style Start fill:#95e1d3
    style RAF fill:#4ecdc4
    style Update fill:#f38181
    style Render fill:#aa96da
    style End fill:#95e1d3
```

### Class Relationships

```mermaid
classDiagram
    class GameEngine {
        -canvas
        -ctx
        -config
        -eventBus
        -stateManager
        -scoreManager
        -ghosty
        +init()
        +start()
        +stop()
        +update(deltaTime)
        +render()
        +resetGame()
    }
    
    class EventBus {
        -listeners
        +on(event, callback)
        +off(event, callback)
        +emit(event, data)
        +once(event, callback)
    }
    
    class Ghosty {
        -x, y
        -velocityY
        -rotation
        -gravityReversed
        +jump()
        +update(deltaTime, state)
        +render(ctx)
        +setGravityReversed(bool)
        +getCollisionCircle()
    }
    
    class PipeManager {
        -activePipes
        -pipePool
        -eventBus
        +update(deltaTime)
        +render(ctx)
        +checkCollision(ghosty)
        +checkScore(ghosty)
        +reset()
    }
    
    class Pipe {
        -x, y
        -gapY, gapSize
        -holes[]
        +update(deltaTime)
        +render(ctx)
        +addHole(x, y, radius)
        +isPointInHole(x, y)
    }
    
    class LaserSystem {
        -rechargeTime
        -ready
        -activeBeams[]
        +shoot(x, y, angle)
        +update(deltaTime)
        +render(ctx)
        +renderTimer(ctx)
    }
    
    class ImpossibleMode {
        -active
        -timeRemaining
        -duration
        +activate()
        +deactivate()
        +update(deltaTime)
        +renderTimer(ctx)
    }
    
    class StateManager {
        -currentState
        -previousState
        -eventBus
        +setState(newState)
        +getState()
        +getMetadata()
    }
    
    class CollisionDetector {
        +checkCircleRectCollision()
        +checkCircleBoundaryCollision()
        +checkPipeCollision()
    }
    
    GameEngine --> EventBus
    GameEngine --> Ghosty
    GameEngine --> PipeManager
    GameEngine --> LaserSystem
    GameEngine --> ImpossibleMode
    GameEngine --> StateManager
    GameEngine --> CollisionDetector
    
    PipeManager --> Pipe
    PipeManager --> EventBus
    
    LaserSystem --> EventBus
    ImpossibleMode --> EventBus
    StateManager --> EventBus
    
    Ghosty ..> CollisionDetector
    PipeManager ..> CollisionDetector
```

### Data Flow: Laser System

```mermaid
flowchart LR
    subgraph Input
        User[User Presses X]
    end
    
    subgraph InputHandler
        IH[InputHandler]
    end
    
    subgraph EventBus
        EB[EventBus]
    end
    
    subgraph GameEngine
        GE[GameEngine Handler]
    end
    
    subgraph LaserSystem
        LS[LaserSystem]
        Beam[LaserBeam]
    end
    
    subgraph PipeManager
        PM[PipeManager]
        Pipes[Active Pipes]
    end
    
    subgraph Effects
        PS[ParticleSystem]
        SF[ScreenFlash]
    end
    
    User --> IH
    IH -->|emit player:shoot| EB
    EB --> GE
    GE -->|shoot()| LS
    LS -->|create| Beam
    LS -->|emit laser:fired| EB
    EB --> GE
    GE -->|check intersections| PM
    PM -->|get pipes| Pipes
    GE -->|addHole()| Pipes
    GE -->|emit particles| PS
    GE -->|flash screen| SF
    
    style User fill:#95e1d3
    style EB fill:#4ecdc4
    style LS fill:#f38181
    style Pipes fill:#aa96da
```

### State Machine

```mermaid
stateDiagram-v2
    [*] --> MENU
    
    MENU --> PLAYING: Click/Space
    
    PLAYING --> PAUSED: Pause (future)
    PLAYING --> GAME_OVER: Collision
    
    PAUSED --> PLAYING: Resume
    PAUSED --> MENU: Quit
    
    GAME_OVER --> PLAYING: Click/Space
    GAME_OVER --> MENU: Quit (future)
    
    note right of MENU
        - Shows title
        - Shows high score
        - Ghosty idle animation
        - Clouds moving
    end note
    
    note right of PLAYING
        - Physics active
        - Collision detection
        - Score tracking
        - All systems active
    end note
    
    note right of GAME_OVER
        - Shows final score
        - Shows high score
        - Ghosty death animation
        - Can restart
    end note
```

---

## 🎮 Controls

### Keyboard
| Key | Action |
|-----|--------|
| `Space` / `Enter` / `↑` / `W` | Jump |
| `X` / `Z` / `Shift` | Shoot Laser |

### Mouse
| Action | Effect |
|--------|--------|
| Left Click | Jump |
| Right Click | Shoot Laser |

### Touch (Mobile)
| Action | Effect |
|--------|--------|
| Tap | Jump |

---

## 🎲 Game Mechanics

### Physics System
- **Gravity**: 800 px/s² (downward acceleration)
- **Jump Velocity**: -300 px/s (upward impulse)
- **Terminal Velocity**: 600 px/s (max fall speed)
- **Frame-Rate Independent**: Uses delta time for consistent physics

### Collision Detection
- **Ghosty Hitbox**: 12px radius circle (forgiving)
- **Pipe Collision**: Circle-rectangle algorithm
- **Boundary Collision**: Ceiling and ground detection
- **Hole Detection**: Laser-created holes allow safe passage
- **Spatial Culling**: Only checks nearby pipes for performance

### Scoring System
- **+1 Point**: For each pipe passed
- **High Score**: Automatically saved to localStorage
- **Statistics**: Total games, total score, average score tracked

### Special Features

#### 🔫 Laser System
- **Recharge Time**: 20 seconds
- **Hole Size**: 70px radius
- **Visual**: Purple beam with glow effect
- **Timer**: Bottom-left corner with progress bar
- **Effect**: Creates permanent holes in pipes

#### ⚡ Impossible Mode
- **Trigger**: Pass through red gravity gates
- **Duration**: 10 seconds
- **Effect**: Gravity reverses (pulls up, jump goes down)
- **Spawn Rate**: Every 15-25 seconds
- **Timer**: Top-left corner with countdown
- **Visual**: Purple particles and screen flash

#### ☁️ Parallax Clouds
- **Layer 1 (Far)**: 30% opacity, 0.2-0.4 px/frame
- **Layer 2 (Mid)**: 50% opacity, 0.5-0.8 px/frame
- **Layer 3 (Near)**: 70% opacity, 1.0-1.5 px/frame
- **Effect**: Creates depth perception

---

## 📁 Project Structure

```
flappy-kiro/
├── index.html                      # Main HTML entry point
├── test.html                       # Module testing page
├── game-config.json                # Game configuration
│
├── src/                            # Source code
│   ├── main.js                     # Entry point & initialization
│   ├── config.js                   # Configuration loader
│   │
│   ├── game-engine.js              # Core game loop & orchestration
│   ├── ghosty.js                   # Player character
│   │
│   ├── pipe.js                     # Pipe obstacle entity
│   ├── pipe-manager.js             # Pipe spawning & pooling
│   │
│   ├── gravity-gate.js             # Gravity gate entity
│   ├── gravity-gate-manager.js     # Gate spawning system
│   ├── impossible-mode.js          # Reversed gravity mode
│   │
│   ├── laser-system.js             # Laser shooting system
│   │
│   ├── cloud-system.js             # Parallax cloud layers
│   │
│   ├── state-manager.js            # Game state machine
│   ├── score-manager.js            # Score tracking & persistence
│   ├── audio-manager.js            # Sound effect management
│   ├── input-handler.js            # Input processing
│   │
│   ├── event-bus.js                # Event system
│   ├── collision-detector.js       # Collision algorithms
│   │
│   ├── particle-system.js          # Particle effects
│   ├── camera-shake.js             # Screen shake effect
│   └── screen-flash.js             # Flash effects
│
├── assets/                         # Game assets
│   ├── ghosty.png                  # Character sprite sheet
│   ├── jump.wav                    # Jump sound
│   ├── score.wav                   # Score sound
│   └── game_over.wav               # Collision sound
│
├── .kiro/                          # Development documentation
│   └── steering/                   # Detailed design docs
│       ├── game-coding-standards.md
│       ├── game-mechanics.md
│       ├── physics-simulation.md
│       ├── visual-design.md
│       └── ...
│
└── docs/                           # Feature documentation
    ├── CLOUD_SYSTEM.md
    ├── IMPOSSIBLE_MODE.md
    ├── LASER_AND_IMPOSSIBLE_MODE.md
    └── IMPLEMENTATION_STATUS.md
```

---

## ⚙️ Configuration

Edit `game-config.json` to customize game parameters:

```json
{
  "canvas": {
    "width": 800,
    "height": 600
  },
  "ghosty": {
    "x": 100,
    "gravity": 800,
    "jumpVelocity": -300,
    "maxFallSpeed": 600,
    "radius": 20
  },
  "pipes": {
    "width": 80,
    "speed": 120,
    "gapSize": 140,
    "spacing": 350,
    "minHeight": 50
  },
  "colors": {
    "background": "#87CEEB",
    "pipe": "#228B22",
    "pipeBorder": "#006400"
  }
}
```

---

## 🛠️ Development

### Architecture Principles

1. **Event-Driven**: Systems communicate via EventBus for loose coupling
2. **Object Pooling**: Pipes and gates reused to minimize GC pressure
3. **State Machine**: Clear state transitions with validation
4. **Component-Based**: Each system has single responsibility
5. **Frame-Rate Independent**: Delta time ensures consistent physics

### Code Organization

```mermaid
graph LR
    subgraph "Presentation Layer"
        HTML[HTML/CSS]
        Canvas[Canvas Rendering]
    end
    
    subgraph "Game Layer"
        Engine[Game Engine]
        Entities[Game Entities]
    end
    
    subgraph "System Layer"
        Managers[System Managers]
        Effects[Visual Effects]
    end
    
    subgraph "Core Layer"
        Events[Event Bus]
        Utils[Utilities]
    end
    
    HTML --> Engine
    Engine --> Canvas
    Engine --> Entities
    Engine --> Managers
    Engine --> Effects
    Managers --> Events
    Effects --> Events
    Entities --> Utils
    Managers --> Utils
    
    style Engine fill:#ff6b6b
    style Events fill:#4ecdc4
    style Entities fill:#95e1d3
```

### Adding New Features

1. **Create System Class**: Implement in `src/`
2. **Integrate with EventBus**: Use events for communication
3. **Add to GameEngine**: Initialize and update in game loop
4. **Update Input**: Add controls if needed
5. **Test**: Use `test.html` for module testing

### Performance Optimization

- **Object Pooling**: Reuse pipes and gates
- **Spatial Culling**: Only check nearby collisions
- **Squared Distance**: Avoid expensive Math.sqrt
- **Integer Coordinates**: Pixel-perfect rendering
- **Batch Rendering**: Group similar draw calls

---

## ⚡ Performance

### Targets
- **Frame Rate**: 60 FPS consistently
- **Frame Budget**: 16.67ms per frame
- **Memory**: Stable, no leaks
- **GC Pauses**: Minimized via object pooling

### Monitoring

The game includes performance monitoring:
- Frame time tracking
- FPS calculation
- Memory usage (via browser DevTools)

### Optimization Techniques

```mermaid
graph TD
    A[Performance Optimization] --> B[Object Pooling]
    A --> C[Spatial Culling]
    A --> D[Efficient Rendering]
    A --> E[Memory Management]
    
    B --> B1[Pipe Pool]
    B --> B2[Gate Pool]
    B --> B3[Particle Pool]
    
    C --> C1[Distance Checks]
    C --> C2[Early Exits]
    C --> C3[Squared Distance]
    
    D --> D1[Batch Draw Calls]
    D --> D2[Integer Coords]
    D --> D3[Canvas State Caching]
    
    E --> E1[No Loop Allocations]
    E --> E2[Cached Values]
    E --> E3[Event Cleanup]
    
    style A fill:#ff6b6b
    style B fill:#4ecdc4
    style C fill:#95e1d3
    style D fill:#f38181
    style E fill:#aa96da
```

---

## 🌐 Browser Support

| Browser | Version | Status |
|---------|---------|--------|
| Chrome | 90+ | ✅ Full Support |
| Firefox | 88+ | ✅ Full Support |
| Safari | 14+ | ✅ Full Support |
| Edge | 90+ | ✅ Full Support |
| Mobile Chrome | Latest | ✅ Touch Support |
| Mobile Safari | Latest | ✅ Touch Support |

### Requirements
- ES6 Module support
- Canvas API
- Web Audio API (optional)
- localStorage (optional)

---

## 📚 Documentation

### Detailed Guides
- [Game Coding Standards](.kiro/steering/game-coding-standards.md)
- [Game Mechanics](.kiro/steering/game-mechanics.md)
- [Physics Simulation](.kiro/steering/physics-simulation.md)
- [Visual Design](.kiro/steering/visual-design.md)
- [Audio-Visual Integration](.kiro/steering/audio-visual-integration.md)

### Feature Documentation
- [Cloud System](CLOUD_SYSTEM.md)
- [Impossible Mode](IMPOSSIBLE_MODE.md)
- [Laser System](LASER_AND_IMPOSSIBLE_MODE.md)
- [Implementation Status](IMPLEMENTATION_STATUS.md)

---

## 🤝 Contributing

Contributions are welcome! Please follow these guidelines:

1. **Code Style**: Follow existing patterns and conventions
2. **Testing**: Test thoroughly before submitting
3. **Documentation**: Update README and docs as needed
4. **Commits**: Use clear, descriptive commit messages

---

## 📄 License

This project is licensed under the MIT License - see [LICENCE.md](LICENCE.md) for details.

---

## 🎉 Credits

**Built with:**
- Vanilla JavaScript (ES6+)
- HTML5 Canvas API
- Web Audio API
- localStorage API

**Developed by:** The Flappy Kiro Team

---

<div align="center">

**[⬆ Back to Top](#flappy-kiro-)**

Made with ❤️ and JavaScript

</div>
