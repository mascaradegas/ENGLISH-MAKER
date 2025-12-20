# Super Smash Bros Melee - Design System Mockup

This document shows the SSBM-inspired styling that will be applied to the English Maker app.

---

## 🎨 Color Palette

### Primary Colors (SSBM Melee UI)
```css
/* Backgrounds */
--melee-dark-blue: #0a0e27;
--melee-blue-gradient-start: #1a1f4d;
--melee-blue-gradient-end: #0d1133;
--melee-panel-bg: rgba(10, 14, 39, 0.95);

/* Gold/Yellow (Active/Highlighted) */
--melee-gold: #f4d03f;
--melee-gold-bright: #ffd700;
--melee-gold-dark: #c9a81c;
--melee-gold-shadow: #8b6914;

/* Silver/Gray (Inactive/Disabled) */
--melee-silver: #c0c0c0;
--melee-silver-dark: #7a7a7a;

/* Accents */
--melee-blue-bright: #4a90e2;
--melee-purple: #6a4c93;
--melee-cyan: #00d9ff;

/* UI Effects */
--melee-glow-gold: rgba(244, 208, 63, 0.6);
--melee-glow-blue: rgba(74, 144, 226, 0.4);
--melee-border-light: rgba(255, 255, 255, 0.3);
--melee-border-dark: rgba(0, 0, 0, 0.5);
```

---

## 🔘 Button Styles

### Gold Metallic Button (Primary Action)
```css
.melee-btn-gold {
  /* Base */
  position: relative;
  padding: 12px 32px;
  border: none;
  border-radius: 8px;

  /* Metallic Gold Gradient */
  background: linear-gradient(
    180deg,
    #ffd700 0%,
    #f4d03f 45%,
    #c9a81c 55%,
    #8b6914 100%
  );

  /* 3D Bevel Effect */
  box-shadow:
    inset 0 2px 4px rgba(255, 255, 255, 0.6),  /* Top shine */
    inset 0 -2px 4px rgba(0, 0, 0, 0.4),        /* Bottom shadow */
    0 4px 8px rgba(0, 0, 0, 0.5),               /* Drop shadow */
    0 0 20px rgba(244, 208, 63, 0.3);           /* Outer glow */

  /* Text */
  color: #1a1f4d;
  font-family: 'Arial Black', sans-serif;
  font-size: 16px;
  font-weight: 900;
  text-transform: uppercase;
  text-shadow:
    0 1px 0 rgba(255, 255, 255, 0.5),
    0 -1px 0 rgba(0, 0, 0, 0.3);
  letter-spacing: 1px;

  cursor: pointer;
  transition: all 0.15s ease;
}

/* Hover State */
.melee-btn-gold:hover:not(:disabled) {
  background: linear-gradient(
    180deg,
    #ffe44d 0%,
    #ffd700 45%,
    #f4d03f 55%,
    #c9a81c 100%
  );

  box-shadow:
    inset 0 2px 4px rgba(255, 255, 255, 0.8),
    inset 0 -2px 4px rgba(0, 0, 0, 0.3),
    0 6px 12px rgba(0, 0, 0, 0.6),
    0 0 30px rgba(244, 208, 63, 0.6);

  transform: translateY(-2px);
}

/* Active/Pressed State */
.melee-btn-gold:active:not(:disabled) {
  background: linear-gradient(
    180deg,
    #c9a81c 0%,
    #f4d03f 45%,
    #ffd700 100%
  );

  box-shadow:
    inset 0 2px 8px rgba(0, 0, 0, 0.5),
    inset 0 -2px 2px rgba(255, 255, 255, 0.3),
    0 2px 4px rgba(0, 0, 0, 0.4);

  transform: translateY(1px);
}

/* Disabled State */
.melee-btn-gold:disabled {
  background: linear-gradient(
    180deg,
    #9a9a9a 0%,
    #7a7a7a 50%,
    #5a5a5a 100%
  );

  box-shadow:
    inset 0 2px 4px rgba(255, 255, 255, 0.2),
    inset 0 -2px 4px rgba(0, 0, 0, 0.3);

  color: #3a3a3a;
  cursor: not-allowed;
  opacity: 0.6;
}
```

### Blue Panel Button (Secondary)
```css
.melee-btn-blue {
  position: relative;
  padding: 10px 24px;
  border: 2px solid rgba(74, 144, 226, 0.8);
  border-radius: 6px;

  /* Blue gradient */
  background: linear-gradient(
    180deg,
    #4a90e2 0%,
    #2d5a9f 50%,
    #1a3a6f 100%
  );

  box-shadow:
    inset 0 1px 3px rgba(255, 255, 255, 0.4),
    inset 0 -1px 3px rgba(0, 0, 0, 0.4),
    0 4px 8px rgba(0, 0, 0, 0.4),
    0 0 15px rgba(74, 144, 226, 0.3);

  color: #ffffff;
  font-family: 'Arial', sans-serif;
  font-size: 14px;
  font-weight: bold;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.8);

  cursor: pointer;
  transition: all 0.15s ease;
}

.melee-btn-blue:hover:not(:disabled) {
  border-color: rgba(74, 144, 226, 1);
  box-shadow:
    inset 0 1px 3px rgba(255, 255, 255, 0.6),
    inset 0 -1px 3px rgba(0, 0, 0, 0.3),
    0 6px 12px rgba(0, 0, 0, 0.5),
    0 0 25px rgba(74, 144, 226, 0.6);

  transform: translateY(-1px);
}
```

---

## 📦 Panel/Container Styles

### Main Menu Panel
```css
.melee-panel {
  position: relative;
  padding: 32px;

  /* Dark blue gradient background */
  background: linear-gradient(
    135deg,
    #1a1f4d 0%,
    #0d1133 50%,
    #0a0e27 100%
  );

  /* Panel border with shine effect */
  border: 3px solid transparent;
  border-image: linear-gradient(
    180deg,
    rgba(255, 255, 255, 0.3) 0%,
    rgba(74, 144, 226, 0.5) 50%,
    rgba(0, 0, 0, 0.3) 100%
  ) 1;

  border-radius: 16px;

  /* Multiple shadows for depth */
  box-shadow:
    inset 0 2px 8px rgba(255, 255, 255, 0.1),   /* Inner top shine */
    inset 0 -2px 8px rgba(0, 0, 0, 0.5),        /* Inner bottom shadow */
    0 8px 32px rgba(0, 0, 0, 0.8),              /* Outer shadow */
    0 0 60px rgba(74, 144, 226, 0.2);           /* Outer glow */

  overflow: hidden;
}

/* Tech pattern overlay */
.melee-panel::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;

  /* Circuit board pattern */
  background-image:
    repeating-linear-gradient(
      0deg,
      transparent,
      transparent 2px,
      rgba(74, 144, 226, 0.03) 2px,
      rgba(74, 144, 226, 0.03) 4px
    ),
    repeating-linear-gradient(
      90deg,
      transparent,
      transparent 2px,
      rgba(74, 144, 226, 0.03) 2px,
      rgba(74, 144, 226, 0.03) 4px
    );

  opacity: 0.5;
  pointer-events: none;
}
```

### Skill Card (Mission/Level Node)
```css
.melee-skill-node {
  position: relative;
  width: 80px;
  height: 80px;

  /* Circular button */
  border-radius: 50%;

  /* Gold metallic gradient */
  background: radial-gradient(
    circle at 30% 30%,
    #ffd700,
    #f4d03f 40%,
    #c9a81c 70%,
    #8b6914
  );

  /* 3D sphere effect */
  box-shadow:
    inset -4px -4px 8px rgba(0, 0, 0, 0.5),     /* Inner shadow (sphere) */
    inset 4px 4px 8px rgba(255, 255, 255, 0.4), /* Inner highlight */
    0 8px 16px rgba(0, 0, 0, 0.6),              /* Drop shadow */
    0 0 40px rgba(244, 208, 63, 0.4);           /* Glow */

  /* Center content */
  display: flex;
  align-items: center;
  justify-content: center;

  /* Text */
  color: #1a1f4d;
  font-family: 'Arial Black', sans-serif;
  font-size: 24px;
  font-weight: 900;
  text-shadow:
    0 2px 0 rgba(255, 255, 255, 0.5),
    0 -1px 0 rgba(0, 0, 0, 0.3);

  cursor: pointer;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
}

/* Hover animation */
.melee-skill-node:hover:not(:disabled) {
  transform: scale(1.1);
  box-shadow:
    inset -4px -4px 8px rgba(0, 0, 0, 0.4),
    inset 4px 4px 8px rgba(255, 255, 255, 0.6),
    0 12px 24px rgba(0, 0, 0, 0.7),
    0 0 60px rgba(244, 208, 63, 0.8);
}

/* Completed state */
.melee-skill-node--completed {
  background: radial-gradient(
    circle at 30% 30%,
    #00ff88,
    #00cc66 40%,
    #009944 70%,
    #006622
  );

  box-shadow:
    inset -4px -4px 8px rgba(0, 0, 0, 0.5),
    inset 4px 4px 8px rgba(255, 255, 255, 0.4),
    0 8px 16px rgba(0, 0, 0, 0.6),
    0 0 40px rgba(0, 255, 136, 0.5);
}

/* Locked state */
.melee-skill-node--locked {
  background: radial-gradient(
    circle at 30% 30%,
    #666666,
    #4a4a4a 40%,
    #2a2a2a 70%,
    #1a1a1a
  );

  box-shadow:
    inset -4px -4px 8px rgba(0, 0, 0, 0.7),
    inset 4px 4px 8px rgba(255, 255, 255, 0.1),
    0 4px 8px rgba(0, 0, 0, 0.5);

  cursor: not-allowed;
  opacity: 0.5;
}
```

---

## ✨ Special Effects

### Glow Animation (for active elements)
```css
@keyframes melee-glow-pulse {
  0%, 100% {
    box-shadow:
      0 0 20px rgba(244, 208, 63, 0.4),
      0 0 40px rgba(244, 208, 63, 0.2);
  }
  50% {
    box-shadow:
      0 0 30px rgba(244, 208, 63, 0.6),
      0 0 60px rgba(244, 208, 63, 0.3);
  }
}

.melee-glow-active {
  animation: melee-glow-pulse 2s ease-in-out infinite;
}
```

### Slide-in Animation (menu entrance)
```css
@keyframes melee-slide-in {
  from {
    opacity: 0;
    transform: translateX(-50px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

.melee-menu-item {
  animation: melee-slide-in 0.3s ease-out forwards;
}

.melee-menu-item:nth-child(1) { animation-delay: 0s; }
.melee-menu-item:nth-child(2) { animation-delay: 0.1s; }
.melee-menu-item:nth-child(3) { animation-delay: 0.2s; }
.melee-menu-item:nth-child(4) { animation-delay: 0.3s; }
```

### Selection Shine Effect
```css
@keyframes melee-shine {
  0% {
    left: -100%;
  }
  100% {
    left: 100%;
  }
}

.melee-btn-gold::after {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 50%;
  height: 100%;
  background: linear-gradient(
    90deg,
    transparent,
    rgba(255, 255, 255, 0.5),
    transparent
  );
  transform: skewX(-20deg);
  transition: left 0.6s ease;
}

.melee-btn-gold:hover::after {
  animation: melee-shine 0.6s ease;
}
```

---

## 📱 Component Examples

### Dashboard Main Menu
```jsx
<div className="melee-panel melee-dashboard">
  <h1 className="melee-title">Main Menu</h1>

  <div className="melee-menu">
    <button className="melee-btn-gold melee-menu-item">
      Vocabulary
    </button>
    <button className="melee-btn-gold melee-menu-item">
      Grammar
    </button>
    <button className="melee-btn-gold melee-menu-item">
      Spelling
    </button>
    <button className="melee-btn-gold melee-menu-item">
      Accuracy
    </button>
  </div>

  <button className="melee-btn-blue">
    Options
  </button>
</div>
```

### Mission Select Screen
```jsx
<div className="melee-panel melee-mission-select">
  <header className="melee-header">
    <button className="melee-btn-blue">← Back</button>
    <h2 className="melee-subtitle">Vocabulary Missions</h2>
  </header>

  <div className="melee-skill-grid">
    <button className="melee-skill-node">1</button>
    <button className="melee-skill-node">2</button>
    <button className="melee-skill-node melee-skill-node--completed">✓</button>
    <button className="melee-skill-node melee-skill-node--locked">🔒</button>
  </div>
</div>
```

---

## 🎯 Typography

```css
/* Main Title (like "Mode Select") */
.melee-title {
  font-family: 'Arial Black', sans-serif;
  font-size: 48px;
  font-weight: 900;
  color: #ffd700;
  text-transform: uppercase;
  letter-spacing: 2px;

  /* Metallic text effect */
  background: linear-gradient(
    180deg,
    #ffffff 0%,
    #ffd700 20%,
    #f4d03f 50%,
    #c9a81c 80%,
    #8b6914 100%
  );
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;

  /* Multiple shadows for depth */
  filter: drop-shadow(0 4px 8px rgba(0, 0, 0, 0.8))
          drop-shadow(0 0 20px rgba(244, 208, 63, 0.4));

  text-align: center;
  margin: 0 0 32px 0;
}

/* Subtitle */
.melee-subtitle {
  font-family: 'Arial', sans-serif;
  font-size: 24px;
  font-weight: bold;
  color: #4a90e2;
  text-transform: uppercase;
  letter-spacing: 1.5px;
  text-shadow:
    0 2px 4px rgba(0, 0, 0, 0.8),
    0 0 10px rgba(74, 144, 226, 0.6);
}

/* Body Text */
.melee-text {
  font-family: 'Arial', sans-serif;
  font-size: 16px;
  color: #ffffff;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.8);
  line-height: 1.5;
}
```

---

## 🎮 Application Strategy

### Phase 1: Core Components
1. Create `src/styles/melee-theme.css` with all base styles
2. Apply to Dashboard (main menu)
3. Apply to Mission Select (category selection)
4. Apply to Skill Map (level nodes)

### Phase 2: Game UI
5. Style game templates (MultipleChoice, WordJumble, etc.)
6. Update answer buttons with gold metallic style
7. Add HUD elements (score, XP, progress bar)

### Phase 3: Polish
8. Add animations (entrance, hover, selection)
9. Sound effects (optional - menu beeps, selection sounds)
10. Fine-tune responsive design

---

## 📐 Layout Grid

```css
/* Dashboard 4-column grid */
.melee-menu {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 24px;
  max-width: 600px;
  margin: 0 auto;
}

/* Mission nodes in horizontal lanes */
.melee-skill-grid {
  display: flex;
  gap: 32px;
  align-items: center;
  padding: 24px;
  overflow-x: auto;
}

/* Responsive breakpoints */
@media (max-width: 768px) {
  .melee-menu {
    grid-template-columns: 1fr;
  }

  .melee-skill-node {
    width: 60px;
    height: 60px;
    font-size: 18px;
  }
}
```

---

## 🎨 Design Principles

1. **Metallic Depth**: Heavy use of gradients and shadows to create 3D beveled effects
2. **High Contrast**: Dark backgrounds (#0a0e27) with bright gold (#ffd700) for maximum visibility
3. **Tactile Feedback**: Buttons should feel "pressable" with hover/active state transforms
4. **Retro-Futuristic**: Circuit patterns, glows, and tech aesthetics
5. **Animation Polish**: Subtle entrance animations, hover effects, and shine sweeps
6. **Consistency**: Gold = primary action, Blue = secondary, Gray = disabled

---

## 🚀 Next Steps

After you approve this design:
1. I'll create `src/styles/melee-theme.css`
2. Apply styles to Dashboard component
3. Apply styles to MissionSelect component
4. Apply styles to SkillMap component
5. Update game templates (buttons, panels)
6. Test and refine

Ready to proceed? 🎮✨
