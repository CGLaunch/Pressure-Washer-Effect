/**
 * Pressure Washer Animation Library
 * 
 * A production-ready vanilla JavaScript animation that simulates a realistic
 * pressure washer cleaning a dirty surface during page scrolling.
 * 
 * Author: CGLaunch
 * License: MIT
 * Version: 1.0.0
 * 
 * USAGE:
 * ------
 * const pw = initPressureWashTransition({
 *   container: '#my-container',
 *   intensity: 1.0,
 *   particleCount: 150
 * });
 * 
 * The animation automatically triggers based on scroll progress.
 * For advanced integration examples, see docs/API.md
 */

(function(window) {
  'use strict';

  // Default configuration object
  // Users can override any of these values during initialization
  const DEFAULT_CONFIG = {
    container: null,
    triggerStart: '0%',
    triggerEnd: '100%',
    intensity: 1.0,
    particleCount: 150,
    wand: {
      width: 15,
      length: 80,
      spreadAngle: 45,
      pressureFactor: 0.8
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
  };

  /**
   * PressureWasherAnimation class
   * 
   * Main class that manages all animation logic, rendering, and physics.
   * Handles:
   * - Canvas setup and rendering
   * - Scroll event tracking
   * - Particle generation and physics
   * - Dirty overlay erosion
   * - Event system
   */
  class PressureWasherAnimation {
    constructor(container, config) {
      this.containerElement = container;
      this.config = { ...DEFAULT_CONFIG, ...config };
      this.canvas = null;
      this.ctx = null;
      this.dirtyOverlay = null;
      this.particles = [];
      this.isAnimating = false;
      this.scrollProgress = 0;
      this.lastFrameTime = 0;
      this.frameCount = 0;
      this.fps = 0;
      this.eventListeners = {};

      // Initialize the animation system
      this.init();
    }

    /**
     * Initialize the animation system
     * Sets up container, canvas, listeners, and starts the render loop
     */
    init() {
      this.setupContainer();
      this.createCanvas();
      this.createDirtyOverlay();
      this.attachScrollListener();
      this.startAnimationLoop();
    }

    /**
     * Setup the container element with proper styling
     * Ensures the container is positioned correctly for canvas rendering
     */
    setupContainer() {
      if (!this.containerElement) {
        console.error('Pressure Washer: No container element provided');
        return;
      }

      // Apply essential styles to container
      this.containerElement.style.position = 'relative';
      this.containerElement.style.width = '100%';
      this.containerElement.style.minHeight = '100vh';
      this.containerElement.style.overflow = 'hidden';
      this.containerElement.style.background = '#1a1a1a';
    }

    /**
     * Create and configure the canvas element
     * Sets up 2D context with DPI scaling for crisp rendering on high-DPI displays
     */
    createCanvas() {
      this.canvas = document.createElement('canvas');
      this.canvas.style.position = 'absolute';
      this.canvas.style.top = '0';
      this.canvas.style.left = '0';
      this.canvas.style.width = '100%';
      this.canvas.style.height = '100%';
      this.canvas.style.display = 'block';
      
      this.containerElement.appendChild(this.canvas);
      this.ctx = this.canvas.getContext('2d', { alpha: true, willReadFrequently: true });
      
      // Handle DPI scaling for crisp rendering on retina displays
      this.resizeCanvas();
      window.addEventListener('resize', () => this.resizeCanvas());
    }

    /**
     * Resize canvas to match container and handle DPI scaling
     * Ensures canvas renders crisply on high-DPI displays
     */
    resizeCanvas() {
      const rect = this.containerElement.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      
      // Set internal canvas resolution higher for DPI
      this.canvas.width = rect.width * dpr;
      this.canvas.height = rect.height * dpr;
      
      // Set displayed size in CSS
      this.canvas.style.width = rect.width + 'px';
      this.canvas.style.height = rect.height + 'px';
      
      // Scale context to account for DPI
      this.ctx.scale(dpr, dpr);
    }

    /**
     * Create the procedurally generated dirty overlay texture
     * Uses noise and gradients to create a realistic dirt/grime appearance
     */
    createDirtyOverlay() {
      const tempCanvas = document.createElement('canvas');
      tempCanvas.width = this.canvas.width / (window.devicePixelRatio || 1);
      tempCanvas.height = this.canvas.height / (window.devicePixelRatio || 1);
      
      const tempCtx = tempCanvas.getContext('2d');
      
      // Generate realistic dirt texture
      this.generateDirtTexture(tempCtx, tempCanvas.width, tempCanvas.height);
      
      // Store as ImageData for efficient pixel manipulation during spray
      this.dirtyOverlay = tempCtx.getImageData(0, 0, tempCanvas.width, tempCanvas.height);
    }

    /**
     * Generate procedural dirt texture using noise and gradients
     * Creates base gradient with random noise and organic dirt particles
     */
    generateDirtTexture(ctx, width, height) {
      // Create base gradient from dark to slightly lighter
      const gradient = ctx.createLinearGradient(0, 0, width, height);
      gradient.addColorStop(0, '#2a2a2a');
      gradient.addColorStop(0.5, '#3a3a3a');
      gradient.addColorStop(1, '#2a2a2a');
      
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);
      
      // Add pixel-level noise for texture
      const imageData = ctx.getImageData(0, 0, width, height);
      const data = imageData.data;
      
      for (let i = 0; i < data.length; i += 4) {
        const noise = Math.random() * 40 - 20; // ±20 variance
        data[i] += noise;     // Red channel
        data[i + 1] += noise; // Green channel
        data[i + 2] += noise; // Blue channel
        // data[i + 3] remains at 255 (fully opaque)
      }
      
      // Add larger organic dirt particles
      for (let i = 0; i < 100; i++) {
        const x = Math.random() * width;
        const y = Math.random() * height;
        const size = Math.random() * 30 + 10;
        
        // Create soft radial gradient for each particle
        const gradient = ctx.createRadialGradient(x, y, 0, x, y, size);
        gradient.addColorStop(0, 'rgba(0,0,0,0.1)');
        gradient.addColorStop(1, 'rgba(0,0,0,0.3)');
        
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(x, y, size, 0, Math.PI * 2);
        ctx.fill();
      }
      
      ctx.putImageData(imageData, 0, 0);
    }

    /**
     * Attach scroll event listener
     * Updates animation progress based on scroll position
     */
    attachScrollListener() {
      window.addEventListener('scroll', () => this.updateScrollProgress());
    }

    /**
     * Update animation progress based on scroll position
     * Calculates scroll progress (0-1) relative to container viewport
     */
    updateScrollProgress() {
      const rect = this.containerElement.getBoundingClientRect();
      const viewportHeight = window.innerHeight;
      
      // Calculate scroll progress (0 to 1)
      const elementTop = rect.top;
      const elementBottom = rect.bottom;
      
      // If element is outside viewport, progress is 0
      if (elementBottom < 0 || elementTop > viewportHeight) {
        this.scrollProgress = 0;
        return;
      }
      
      // Calculate progress from when element enters to when it leaves viewport
      const totalDistance = elementBottom - elementTop;
      const distance = viewportHeight - elementTop;
      this.scrollProgress = Math.max(0, Math.min(1, distance / (viewportHeight + totalDistance)));
      
      // Only animate if progress is between 0 and 1
      this.isAnimating = this.scrollProgress > 0 && this.scrollProgress < 1;
    }

    /**
     * Start the main animation loop using requestAnimationFrame
     * Calls update and render for each frame at ~60 FPS
     */
    startAnimationLoop() {
      const animate = (timestamp) => {
        if (this.lastFrameTime === 0) this.lastFrameTime = timestamp;
        
        const deltaTime = timestamp - this.lastFrameTime;
        this.lastFrameTime = timestamp;
        
        // Calculate FPS for performance monitoring
        this.frameCount++;
        if (this.frameCount % 10 === 0) {
          this.fps = Math.round(1000 / deltaTime);
        }
        
        // Update and render only when animating or particles exist
        if (this.isAnimating || this.particles.length > 0) {
          this.update(deltaTime);
          this.render();
        }
        
        requestAnimationFrame(animate);
      };
      
      requestAnimationFrame(animate);
    }

    /**
     * Update animation state and physics
     * - Updates wand position based on scroll
     * - Generates and updates particles
     * - Applies spray erosion effect to dirty overlay
     */
    update(deltaTime) {
      const progress = this.scrollProgress;
      
      // Get canvas dimensions
      const canvasWidth = this.canvas.width / (window.devicePixelRatio || 1);
      const canvasHeight = this.canvas.height / (window.devicePixelRatio || 1);
      
      // Calculate wand position: enters from lower left, moves across screen
      const wandX = -100 + progress * (canvasWidth + 200);
      const wandY = canvasHeight - 100;
      const wandAngle = -45; // Spray angle upward
      
      // Generate particles while animating
      if (progress > 0 && progress < 1) {
        this.generateParticles(wandX, wandY, wandAngle, this.config.intensity, deltaTime);
      }
      
      // Update existing particles and remove expired ones
      this.particles = this.particles.filter(p => {
        p.update(deltaTime, this.config.particles.gravityStrength);
        return p.lifetime > 0;
      });
      
      // Apply spray effect to dirty overlay (erode it)
      this.applySprayEffect(wandX, wandY, wandAngle);
    }

    /**
     * Generate water particles (droplets and mist)
     * Distributes particles in a cone pattern based on wand angle and spread
     */
    generateParticles(startX, startY, angle, intensity, deltaTime) {
      // Calculate particles per frame, normalized to 60fps (16ms per frame)
      const sprayPerFrame = Math.max(1, Math.round(this.config.particleCount * deltaTime / 16));
      
      for (let i = 0; i < sprayPerFrame; i++) {
        const isDroplet = Math.random() < 0.7; // 70% droplets, 30% mist
        
        if (isDroplet) {
          // Create water droplet particle
          const spreadAngle = (Math.random() - 0.5) * this.config.wand.spreadAngle;
          const particleAngle = (angle + spreadAngle) * Math.PI / 180;
          
          const speed = (5 + Math.random() * 8) * intensity;
          const vx = Math.cos(particleAngle) * speed;
          const vy = Math.sin(particleAngle) * speed;
          
          const size = this.config.particles.dropletSize.min + 
                       Math.random() * (this.config.particles.dropletSize.max - this.config.particles.dropletSize.min);
          
          this.particles.push(new Particle(startX, startY, vx, vy, size, 'droplet', 2000));
        } else {
          // Create mist particle (less dense, travels further)
          const spreadAngle = (Math.random() - 0.5) * (this.config.wand.spreadAngle + 30);
          const particleAngle = (angle + spreadAngle) * Math.PI / 180;
          
          const speed = (3 + Math.random() * 5) * intensity * 0.7;
          const vx = Math.cos(particleAngle) * speed;
          const vy = Math.sin(particleAngle) * speed;
          
          const size = this.config.particles.mistSize.min + 
                       Math.random() * (this.config.particles.mistSize.max - this.config.particles.mistSize.min);
          
          this.particles.push(new Particle(startX, startY, vx, vy, size, 'mist', 1500));
        }
      }
      
      // Prevent particle array from growing unbounded
      if (this.particles.length > this.config.particleCount * 2) {
        this.particles = this.particles.slice(this.particles.length - this.config.particleCount);
      }
    }

    /**
     * Apply spray effect to the dirty overlay
     * Simulates pressure washer removing dirt by reducing alpha in spray area
     * Creates soft-edge circular brush for realistic erosion
     */
    applySprayEffect(wandX, wandY, wandAngle) {
      if (!this.dirtyOverlay) return;
      
      const blurRadius = this.config.spray.blurRadius * this.config.intensity;
      const sprayLength = 200 * this.config.intensity;
      const angle = wandAngle * Math.PI / 180;
      
      // Calculate where spray impact occurs
      const endX = wandX + Math.cos(angle) * sprayLength;
      const endY = wandY + Math.sin(angle) * sprayLength;
      
      const data = this.dirtyOverlay.data;
      const width = this.dirtyOverlay.width;
      const height = this.dirtyOverlay.height;
      
      // Erode pixels in circular spray area using soft brush
      for (let dy = -blurRadius; dy <= blurRadius; dy++) {
        for (let dx = -blurRadius; dx <= blurRadius; dx++) {
          const distance = Math.sqrt(dx * dx + dy * dy);
          
          // Only process pixels within spray radius
          if (distance <= blurRadius) {
            const x = Math.round(endX + dx);
            const y = Math.round(endY + dy);
            
            // Bounds check
            if (x >= 0 && x < width && y >= 0 && y < height) {
              const idx = (y * width + x) * 4;
              
              // Create soft falloff at edges for natural appearance
              const falloff = 1 - (distance / blurRadius);
              const erodeFactor = Math.pow(falloff, 2) * 0.15; // Adjust 0.15 for erosion speed
              
              // Reduce opacity of dirt (alpha channel)
              data[idx + 3] = Math.max(0, data[idx + 3] * (1 - erodeFactor));
            }
          }
        }
      }
    }

    /**
     * Render the current frame
     * Draws dirty overlay and particles to canvas
     */
    render() {
      const rect = this.containerElement.getBoundingClientRect();
      const canvasWidth = rect.width;
      const canvasHeight = rect.height;
      
      // Clear canvas with dark background
      this.ctx.fillStyle = '#1a1a1a';
      this.ctx.fillRect(0, 0, canvasWidth, canvasHeight);
      
      // Draw eroded dirty overlay
      if (this.dirtyOverlay && this.scrollProgress > 0) {
        this.ctx.putImageData(this.dirtyOverlay, 0, 0);
      }
      
      // Draw all particles
      this.particles.forEach(particle => {
        particle.render(this.ctx, canvasWidth, canvasHeight);
      });
      
      // Draw wand and glow effect
      if (this.scrollProgress > 0 && this.scrollProgress < 1) {
        this.renderWand(canvasWidth, canvasHeight);
      }
    }

    /**
     * Render the pressure washer wand and its glow effect
     * Shows wand position and pressure intensity
     */
    renderWand(canvasWidth, canvasHeight) {
      const progress = this.scrollProgress;
      const wandX = -100 + progress * (canvasWidth + 200);
      const wandY = canvasHeight - 100;
      const wandAngle = -45;
      
      this.ctx.save();
      
      // Draw wand handle line
      this.ctx.strokeStyle = 'rgba(0,0,0,0.3)';
      this.ctx.lineWidth = this.config.wand.width;
      this.ctx.lineCap = 'round';
      
      const angle = wandAngle * Math.PI / 180;
      const endX = wandX + Math.cos(angle) * this.config.wand.length;
      const endY = wandY + Math.sin(angle) * this.config.wand.length;
      
      this.ctx.beginPath();
      this.ctx.moveTo(wandX, wandY);
      this.ctx.lineTo(endX, endY);
      this.ctx.stroke();
      
      // Draw glow effect at wand tip
      const tipGradient = this.ctx.createRadialGradient(endX, endY, 0, endX, endY, 40);
      tipGradient.addColorStop(0, 'rgba(200,220,255,0.3)');
      tipGradient.addColorStop(1, 'rgba(200,220,255,0.0)');
      
      this.ctx.fillStyle = tipGradient;
      this.ctx.beginPath();
      this.ctx.arc(endX, endY, 40, 0, Math.PI * 2);
      this.ctx.fill();
      
      this.ctx.restore();
    }

    /**
     * Update configuration in real-time
     * Allows changing parameters without re-initializing
     */
    updateConfig(newConfig) {
      this.config = { ...this.config, ...newConfig };
    }

    /**
     * Simple event system for animation lifecycle
     * Allows external code to listen to animation events
     */
    on(event, callback) {
      if (!this.eventListeners[event]) {
        this.eventListeners[event] = [];
      }
      this.eventListeners[event].push(callback);
    }

    /**
     * Emit event to all listeners
     */
    emit(event, data) {
      if (this.eventListeners[event]) {
        this.eventListeners[event].forEach(callback => callback(data));
      }
    }
  }

  /**
   * Particle class for water droplets and mist
   * 
   * Handles:
   * - Velocity and position
   * - Gravity and air resistance
   * - Lifetime management (fade in/out)
   * - Rendering with appropriate styling
   */
  class Particle {
    constructor(x, y, vx, vy, size, type, lifetime) {
      this.x = x;
      this.y = y;
      this.vx = vx;
      this.vy = vy;
      this.size = size;
      this.type = type; // 'droplet' or 'mist'
      this.lifetime = lifetime;
      this.maxLifetime = lifetime;
      // Air resistance: mist has more drag than droplets
      this.airResistance = type === 'mist' ? 0.95 : 0.98;
    }

    /**
     * Update particle physics
     * Applies gravity, air resistance, and updates position
     */
    update(deltaTime, gravity) {
      // Apply gravity acceleration
      this.vy += gravity * (deltaTime / 16);
      
      // Apply air resistance (damping)
      this.vx *= this.airResistance;
      this.vy *= this.airResistance;
      
      // Update position based on velocity
      this.x += this.vx * (deltaTime / 16);
      this.y += this.vy * (deltaTime / 16);
      
      // Decrease lifetime
      this.lifetime -= deltaTime;
    }

    /**
     * Render particle to canvas
     * Droplets are rendered as spheres with reflections
     * Mist is rendered as soft halos
     */
    render(ctx, canvasWidth, canvasHeight) {
      // Don't render particles outside viewport (with margin)
      if (this.x < -100 || this.x > canvasWidth + 100 ||
          this.y < -100 || this.y > canvasHeight + 100) {
        return;
      }
      
      // Calculate alpha fade based on lifetime
      const progress = 1 - (this.lifetime / this.maxLifetime);
      let alpha;
      
      if (progress < 0.2) {
        // Fade in over first 20% of lifetime
        alpha = progress / 0.2;
      } else if (progress > 0.8) {
        // Fade out over last 20% of lifetime
        alpha = (1 - progress) / 0.2;
      } else {
        // Full opacity in middle
        alpha = 1;
      }
      
      ctx.save();
      
      if (this.type === 'droplet') {
        // Draw water droplet with sphere-like appearance
        ctx.fillStyle = `rgba(200, 220, 255, ${alpha * 0.6})`;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        
        // Add highlight for water shine/reflection
        ctx.fillStyle = `rgba(255, 255, 255, ${alpha * 0.4})`;
        ctx.beginPath();
        ctx.arc(this.x - this.size * 0.3, this.y - this.size * 0.3, this.size * 0.3, 0, Math.PI * 2);
        ctx.fill();
        
        // Draw subtle shadow beneath droplet
        ctx.fillStyle = `rgba(0, 0, 0, ${alpha * 0.2})`;
        ctx.beginPath();
        ctx.ellipse(this.x, this.y + this.size + 3, this.size * 1.5, this.size * 0.3, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Draw mist as soft radial gradient
        const mistGradient = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, this.size * 4);
        mistGradient.addColorStop(0, `rgba(200, 220, 255, ${alpha * 0.4})`);
        mistGradient.addColorStop(1, `rgba(200, 220, 255, 0)`);
        
        ctx.fillStyle = mistGradient;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size * 4, 0, Math.PI * 2);
        ctx.fill();
      }
      
      ctx.restore();
    }
  }

  /**
   * Main initialization function
   * This is the public API exposed to users
   * 
   * @param {Object} options - Configuration object
   * @returns {PressureWasherAnimation} Instance with public API
   * 
   * Example:
   * const pw = initPressureWashTransition({
   *   container: '#my-container',
   *   intensity: 1.1,
   *   particleCount: 150
   * });
   */
  window.initPressureWashTransition = function(options) {
    // Handle string selectors (convert to element)
    let container = options.container;
    if (typeof container === 'string') {
      container = document.querySelector(container);
    }
    
    if (!container) {
      console.error('Pressure Washer: Container element not found');
      return null;
    }
    
    // Create and return animation instance
    return new PressureWasherAnimation(container, options);
  };

  // Also expose classes for advanced usage
  window.PressureWasherAnimation = PressureWasherAnimation;
  window.Particle = Particle;

})(window);
