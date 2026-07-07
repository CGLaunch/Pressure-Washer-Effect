# Pressure Washer Animation - API Documentation

## Table of Contents

1. [Initialization](#initialization)
2. [Configuration Options](#configuration-options)
3. [Instance Methods](#instance-methods)
4. [Events](#events)
5. [Advanced Usage](#advanced-usage)
6. [Performance Tuning](#performance-tuning)

---

## Initialization

### `initPressureWashTransition(options)`

The main entry point for the library. Creates and initializes a pressure washer animation instance.

**Parameters:**

```javascript
const instance = initPressureWashTransition({
  container: '#my-container',        // Required: DOM element or CSS selector
  intensity: 1.0,                    // Optional: Spray power (0.5-1.5)
  particleCount: 150,                // Optional: Number of particles
  triggerStart: '0%',                // Optional: When animation starts
  triggerEnd: '100%',                // Optional: When animation ends
  wand: { /* ... */ },               // Optional: Wand configuration
  spray: { /* ... */ },              // Optional: Spray configuration
  particles: { /* ... */ }           // Optional: Particle configuration
});
```

**Returns:** Animation instance object with methods and properties

**Example:**

```javascript
const pw = initPressureWashTransition({
  container: document.getElementById('transition'),
  intensity: 1.1
});
```

---

## Configuration Options

### Default Configuration

All options are optional. Below are the defaults:

```javascript
{
  // Main container
  container: null,                   // DOM element (required)
  
  // Animation timing
  triggerStart: '0%',               // Viewport percentage when animation starts
  triggerEnd: '100%',               // Viewport percentage when animation ends
  
  // Spray intensity (0.5 = weak, 1.0 = normal, 1.5 = strong)
  intensity: 1.0,
  
  // Total particles to maintain
  particleCount: 150,
  
  // Wand configuration
  wand: {
    width: 15,                      // Wand thickness in pixels
    length: 80,                     // Wand length in pixels
    spreadAngle: 45,                // Spray cone angle in degrees
    pressureFactor: 0.8             // Affects spray velocity
  },
  
  // Spray appearance
  spray: {
    color: '#ffffff',               // Base spray color (rarely visible)
    opacity: 0.8,                   // Spray opacity
    blurRadius: 25                  // Soft edge blur in pixels
  },
  
  // Particle behavior
  particles: {
    dropletSize: { min: 2, max: 8 },     // Droplet size range
    mistSize: { min: 0.5, max: 3 },      // Mist particle size range
    dropletCount: 100,                   // Droplets per frame
    mistCount: 50,                       // Mist particles per frame
    gravityStrength: 0.3                 // Gravity effect (0-1)
  }
}
```

### Intensity Levels

The `intensity` parameter affects spray velocity, spread, and particle generation:

- **0.5** - Gentle spray, subtle effect, good for subtle transitions
- **1.0** - Balanced spray, recommended for most use cases
- **1.5** - Powerful spray, dramatic effect, may impact performance

### Wand Configuration

```javascript
wand: {
  width: 12,          // Thin wand (8-15px)
  length: 100,        // Long spray reach (60-120px)
  spreadAngle: 60,    // Wide spray pattern (20-80°)
  pressureFactor: 1.2 // More powerful (0.5-2.0)
}
```

### Particle Configuration

Control particle behavior for custom effects:

```javascript
particles: {
  dropletSize: { min: 3, max: 10 },  // Larger droplets
  mistSize: { min: 1, max: 5 },      // Thicker mist
  dropletCount: 80,                  // Fewer droplets (performance)
  mistCount: 40,                     // Less mist
  gravityStrength: 0.5               // Stronger gravity
}
```

---

## Instance Methods

### `updateConfig(newConfig)`

Update configuration in real-time without recreating the instance.

```javascript
const pw = initPressureWashTransition({ container: '#pw' });

// Update intensity
pw.updateConfig({ intensity: 1.2 });

// Update multiple settings
pw.updateConfig({
  intensity: 1.1,
  particleCount: 200,
  wand: { spreadAngle: 60 }
});
```

### `on(event, callback)`

Listen to animation events.

```javascript
const pw = initPressureWashTransition({ container: '#pw' });

pw.on('start', () => {
  console.log('Animation started');
});

pw.on('complete', () => {
  console.log('Animation completed');
});
```

### `emit(event, data)`

Manually trigger events (advanced usage).

```javascript
pw.emit('start');
```

---

## Events

The animation instance emits the following events:

### `'start'`

Fired when the animation begins (user scrolls into the container).

```javascript
pw.on('start', () => {
  console.log('Cleaning started!');
  // Play a sound, trigger other effects, etc.
});
```

### `'complete'`

Fired when the animation finishes (user scrolls past the container).

```javascript
pw.on('complete', () => {
  console.log('Surface is clean!');
});
```

---

## Advanced Usage

### Multiple Animations

Create multiple pressure washer animations on the same page:

```javascript
const pw1 = initPressureWashTransition({
  container: '#section-1',
  intensity: 1.0
});

const pw2 = initPressureWashTransition({
  container: '#section-2',
  intensity: 1.2,
  particleCount: 200
});
```

### Dynamic Content

Update animation based on user interactions:

```javascript
const pw = initPressureWashTransition({ container: '#pw' });

function setAggressiveMode() {
  pw.updateConfig({
    intensity: 1.5,
    wand: { pressureFactor: 1.5 }
  });
}

function setGentleMode() {
  pw.updateConfig({
    intensity: 0.7,
    wand: { pressureFactor: 0.6 }
  });
}

button.addEventListener('click', setAggressiveMode);
```

### Performance Monitoring

The instance stores FPS information:

```javascript
const pw = initPressureWashTransition({ container: '#pw' });

setInterval(() => {
  console.log(`FPS: ${pw.fps}`);
}, 1000);
```

### Accessing Internal State

For advanced customization, you can access instance properties:

```javascript
const pw = initPressureWashTransition({ container: '#pw' });

// Current scroll progress (0-1)
console.log(pw.scrollProgress);

// Active particles array
console.log(pw.particles.length);

// Canvas context for custom drawing
pw.ctx.fillStyle = '#ff0000';
```

---

## Performance Tuning

### Desktop Performance (Target: 60 FPS)

For smooth desktop experience:

```javascript
const pw = initPressureWashTransition({
  container: '#pw',
  intensity: 1.1,
  particleCount: 200,      // Higher particle count
  particles: {
    dropletCount: 120,
    mistCount: 80
  }
});
```

### Mobile Performance (Target: 30-60 FPS)

For mobile optimization:

```javascript
const particleCount = window.innerWidth < 768 ? 80 : 150;

const pw = initPressureWashTransition({
  container: '#pw',
  intensity: 0.9,
  particleCount: particleCount,
  particles: {
    dropletCount: Math.round(particleCount * 0.6),
    mistCount: Math.round(particleCount * 0.4),
    gravityStrength: 0.4    // Reduced physics calculations
  }
});
```

### Low-End Device Performance

For maximum performance on slow devices:

```javascript
const pw = initPressureWashTransition({
  container: '#pw',
  intensity: 0.8,
  particleCount: 50,         // Minimal particles
  spray: {
    blurRadius: 15           // Less blur processing
  },
  particles: {
    dropletCount: 30,
    mistCount: 20,
    gravityStrength: 0.2
  }
});
```

### Performance Checklist

- ✓ Reduce `particleCount` on slower devices
- ✓ Lower `intensity` to reduce physics calculations
- ✓ Decrease `spray.blurRadius` for faster rendering
- ✓ Reduce `mistCount` (mist is more expensive than droplets)
- ✓ Test with Chrome DevTools Performance tab
- ✓ Monitor FPS with console
- ✓ Avoid other heavy animations on the same page

---

## Browser Compatibility

| Browser | Version | Status |
|---------|---------|--------|
| Chrome  | 60+     | ✓ Full support |
| Firefox | 55+     | ✓ Full support |
| Safari  | 12+     | ✓ Full support |
| Edge    | 79+     | ✓ Full support |
| iOS Safari | 12+ | ✓ Full support |
| Chrome Android | Latest | ✓ Full support |

---

## Troubleshooting

### Animation not triggering

```javascript
// Ensure container has sufficient height
const container = document.getElementById('pw');
console.log('Container height:', container.offsetHeight);

// Check if scroll area exists
console.log('Document height:', document.documentElement.scrollHeight);
console.log('Viewport height:', window.innerHeight);
```

### Poor performance

```javascript
// Reduce particle count
pw.updateConfig({ particleCount: 100 });

// Monitor FPS
setInterval(() => {
  if (pw.fps < 30) {
    console.warn('Low FPS detected:', pw.fps);
  }
}, 1000);
```

### Spray not showing

```javascript
// Check container visibility
console.log('Container visible:', container.offsetWidth > 0);

// Verify z-index
console.log('Container z-index:', getComputedStyle(container).zIndex);
```

---

## License

MIT License - Free for commercial and personal use
