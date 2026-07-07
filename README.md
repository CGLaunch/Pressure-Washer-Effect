# Pressure Washer Animation Library

A production-ready, vanilla JavaScript animation library that simulates a realistic pressure washer cleaning a dirty surface during page scrolling. Perfect for creating engaging hero transitions and visual storytelling on websites.

## Features

✨ **Premium Visual Effects**
- Realistic pressure washer physics and water spray dynamics
- High-pressure water stream with soft edge blending
- Realistic water droplets, mist particles, and surface reflections
- Smooth 60 FPS animation on desktop devices

⚡ **Performance Optimized**
- Vanilla JavaScript (no frameworks or heavy dependencies)
- Efficient Canvas/SVG rendering
- Mobile responsive with performance scaling
- Minimal bundle size

🏄 **Easy Integration**
- Drop-in reusable component
- Single initialization function
- Works with any existing website
- Clean, well-documented code

## Installation

1. Clone or download this repository
2. Include the necessary files in your project:
   - `lib/pressure-washer.js` - Main library file
   - `lib/pressure-washer.css` - Styling
3. Include them in your HTML:

```html
<link rel="stylesheet" href="path/to/pressure-washer.css">
<script src="path/to/pressure-washer.js"></script>
```

## Basic Usage

### HTML Setup

```html
<!DOCTYPE html>
<html>
<head>
  <link rel="stylesheet" href="pressure-washer.css">
</head>
<body>
  <!-- Your content here -->
  <div id="transition-section" class="pw-container"></div>
  
  <script src="pressure-washer.js"></script>
  <script>
    // Initialize the effect
    initPressureWashTransition({
      container: '#transition-section',
      triggerStart: '0%',      // When animation starts (% of viewport)
      triggerEnd: '100%',      // When animation ends
      intensity: 1.0,          // 0.5 to 1.5 - controls spray power
      particleCount: 150       // Number of water particles (lower = better performance)
    });
  </script>
</body>
</html>
```

### Advanced Configuration

```javascript
initPressureWashTransition({
  container: document.getElementById('my-section'),
  triggerStart: '20%',
  triggerEnd: '80%',
  intensity: 1.2,
  particleCount: 200,
  wand: {
    width: 15,
    length: 80,
    spreadAngle: 45,    // Degrees
    pressureFactor: 0.8 // 0 to 2
  },
  spray: {
    color: '#ffffff',
    opacity: 0.8,
    blurRadius: 25
  },
  particles: {
    dropletSize: { min: 2, max: 8 },
    mistSize: { min: 0.5, max: 3 },
    dropletCount: 100,
    mistCount: 50,
    gravityStrength: 0.3
  }
});
```

## Integration Example

### Integrating into an existing website:

```html
<!-- Your website header -->
<header class="hero">
  <h1>Welcome</h1>
</header>

<!-- Pressure washer transition section -->
<div id="pw-transition" class="pw-container"></div>

<!-- Next section revealed -->
<section class="content">
  <h2>Revealed Content</h2>
  <p>This content is revealed as the pressure washer cleans the dirty overlay.</p>
</section>

<script src="pressure-washer.js"></script>
<script>
  // Simple one-liner integration
  initPressureWashTransition({
    container: '#pw-transition',
    intensity: 1.1
  });
</script>
```

## How It Works

### Technical Overview

1. **Dirty Overlay Layer**: A textured canvas overlay sits on top of content
2. **Scroll Tracking**: Scroll progress triggers the spray animation
3. **Realistic Physics**: 
   - Water stream follows pressure washer wand trajectory
   - Pressure affects spray width and particle behavior
   - Particles fall with gravity and air resistance
4. **Non-destructive Cleaning**:
   - Spray removes overlay pixels in a circular region
   - Soft edge blending creates realistic water erosion effect
   - Beneath content is gradually revealed
5. **Visual Polish**:
   - Water droplets cast shadows and create depth
   - Mist effect adds atmospheric quality
   - Light reflections simulate wet surfaces

### Browser Support

- Chrome 60+
- Firefox 55+
- Safari 12+
- Edge 79+
- Mobile browsers (iOS Safari 12+, Chrome Android)

### Performance Tips

- **On slower devices**: Reduce `particleCount` to 50-100
- **For mobile**: Set `intensity` to 0.8-1.0
- **Large sections**: Increase `triggerEnd` percentage to spread animation over more scroll
- **CPU load**: Monitor FPS using browser DevTools; reduce particles if needed

## File Structure

```
Pressure-Washer-Effect/
├── README.md                    # This file
├── index.html                   # Demo page
├── styles/
│   └── demo.css                # Demo styling
├── lib/
│   ├── pressure-washer.js       # Main library (can be copied to your project)
│   └── pressure-washer.css      # Library styles
└── docs/
    └── API.md                   # Detailed API documentation
```

## Customization

### Change the spray appearance:

```javascript
initPressureWashTransition({
  container: '#pw-section',
  spray: {
    color: '#e0f7ff',
    opacity: 0.9,
    blurRadius: 35
  }
});
```

### Update animation in real-time:

```javascript
const pw = initPressureWashTransition({
  container: '#pw',
  intensity: 1.0
});

// Change settings dynamically
pw.updateConfig({ intensity: 1.3 });
```

### Event listeners:

```javascript
const pw = initPressureWashTransition({ container: '#pw' });

pw.on('start', () => console.log('Cleaning started'));
pw.on('complete', () => console.log('Surface clean!'));
```

## Performance Considerations

**Target Performance**: 60 FPS on desktop, 30-60 FPS on mobile

- **Canvas vs SVG**: This library uses Canvas for best performance
- **GPU Acceleration**: CSS transforms and will-change are used
- **Particle Culling**: Particles outside viewport are not rendered
- **Texture Optimization**: Dirty overlay is rendered once, modified in-place

## Troubleshooting

### Animation not triggering
- Check that container element exists
- Verify scroll area has enough height (animation needs scroll room)
- Check browser console for errors

### Poor performance
- Reduce `particleCount`
- Lower `intensity` value
- Check for other heavy animations on the page
- Use Chrome DevTools Performance tab to profile

### Spray not showing correctly
- Ensure container has sufficient width/height
- Check that overflow isn't hidden
- Verify z-index of container isn't conflicting

## License

MIT License - Feel free to use in commercial projects

## Credits

Created as a production-ready animation component for modern web experiences.

## Support

For issues, questions, or suggestions, please open an issue on GitHub.
