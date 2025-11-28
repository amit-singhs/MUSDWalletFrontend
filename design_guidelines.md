# Blue Dollar - Blueprint Design System

## Design Philosophy

Blue Dollar embraces a **Blueprint Aesthetic** - clean, precise, and architectural. The design honors the "Blue Dollar" name through a restrained palette of blues, creating the feel of viewing a high-end architectural blueprint rendered in modern glass and light.

### Core Principles

1. **Restraint Over Variety** - Limited color palette, consistent application
2. **Precision Typography** - Refined letter-spacing, weight hierarchy, optical balance
3. **Structural Clarity** - Grid-based layouts, clear visual hierarchy
4. **Glass & Light** - Frosted surfaces, subtle glows, translucent layers
5. **Apple-Level Polish** - Attention to micro-details, smooth animations, premium feel

---

## Color System

### Primary Palette (Blueprint Blues)

| Token | Hex | Usage |
|-------|-----|-------|
| `ink` | #0A1628 | Primary text (dark mode bg) |
| `navy` | #0F2847 | Dark mode surfaces |
| `midnight` | #1A3A5C | Dark mode elevated surfaces |
| `steel` | #2B5278 | Interactive element base |
| `azure` | #4A90D9 | **Primary accent** - The Blue Dollar blue |
| `cyan` | #7EC8E3 | Luminous highlights |
| `frost` | #B8DCF0 | Glow effects, light accents |

### Neutrals (Blueprint Paper)

| Token | Hex | Usage |
|-------|-----|-------|
| `paper` | #F8FBFD | Light mode surfaces |
| `vellum` | #EDF4F8 | Light mode backgrounds |
| `graphite` | #6B8299 | Secondary text |
| `silver` | #94A7B8 | Tertiary/disabled |

### Semantic Colors (Blue-Tinted)

| State | Light | Dark | Usage |
|-------|-------|------|-------|
| Success | #2D9D78 | #4ABA94 | Confirmations, positive amounts |
| Warning | #D4A853 | #E8C270 | Cautions, demo indicators (use sparingly) |
| Error | #C75B5B | #E08080 | Errors, negative states |

### Color Rules

- **NO rainbow approach** - Every color must be in the blue spectrum or a semantic state
- **Demo indicators** - Use warning gold sparingly, only for explicit demo UI
- **Success states** - Teal-blue, not bright green
- **Buttons** - Primary uses `azure`, never other accent colors

---

## Typography

### Font Stack

```
iOS: SF Pro Display / SF Pro Text (system)
Android: Roboto
Web: -apple-system, 'SF Pro Display', 'Segoe UI', Roboto
Mono: SF Mono, Menlo, Monaco
```

### Type Scale with Letter-Spacing

| Style | Size | Weight | Line Height | Letter Spacing | Usage |
|-------|------|--------|-------------|----------------|-------|
| displayLarge | 40px | 300 | 48px | -1.5px | Hero balance |
| displayMedium | 32px | 300 | 40px | -1.0px | Large amounts |
| titleLarge | 22px | 500 | 28px | -0.5px | Screen titles |
| titleMedium | 18px | 500 | 24px | -0.3px | Section headers |
| bodyLarge | 17px | 400 | 26px | 0 | Primary content |
| body | 15px | 400 | 22px | 0 | Default text |
| caption | 12px | 500 | 16px | +0.2px | Metadata |
| label | 11px | 600 | 14px | +0.8px | UPPERCASE annotations |

### Typography Rules

1. **Negative tracking for large text** - Tighten letter-spacing as size increases
2. **Positive tracking for small/uppercase** - Open up small text for readability
3. **Light weights for heroes** - Display text uses weight 300 for elegance
4. **Medium weights for UI** - Buttons and labels use 500-600 for clarity
5. **Monospace for technical** - Addresses, transaction IDs, codes

---

## Spacing & Grid

### Spacing Scale

```
xs: 4px   - Tight internal padding
sm: 8px   - Default gaps
md: 12px  - Component padding
lg: 16px  - Section spacing
xl: 24px  - Major sections
2xl: 32px - Screen padding
3xl: 48px - Hero spacing
4xl: 64px - Maximum spacing
```

### Grid System

- **Blueprint grid overlay** - Subtle 24px grid visible in backgrounds
- **8px baseline** - All vertical rhythm aligns to 8px
- **Consistent padding** - Cards use 16-24px internal padding

---

## Components

### Balance Card (Hero)

```
- Frosted glass background with subtle blue tint
- Blueprint grid overlay (barely visible)
- Large balance: displayLarge, weight 300, ink/paper color
- Currency symbol: smaller, graphite color, aligned to baseline
- Subtle inner glow on dark mode
- Border: 1px azure at 15% opacity
```

### Buttons

**Primary Button**
```
- Background: azure (#4A90D9)
- Text: white, weight 600
- Height: 52px
- Radius: 14px
- Subtle glow shadow on press
- No harsh gradients
```

**Secondary Button**
```
- Background: transparent
- Border: 1.5px azure
- Text: azure, weight 600
- Height: 52px
- Radius: 14px
```

**Ghost Button**
```
- Background: transparent
- Text: azure, weight 500
- No border
- Subtle hover/press state
```

### Cards

```
- Background: paper (light) / midnight (dark)
- Border: 1px, border color from theme
- Radius: 14px
- Padding: 16px
- NO heavy drop shadows
- Subtle elevation only (level1 or level2)
```

### Tab Bar

```
- Floating glass rail aesthetic
- Translucent background with blur
- Selected icon: azure with subtle glow
- Unselected: graphite
- Center FAB: azure with glow shadow
```

### List Items

```
- Height: 64-72px
- Left: Icon in subtle container or avatar
- Content: Primary text (body), secondary (caption)
- Right: Amount or chevron
- Separator: 1px, extends from icon to edge
- Blueprint measurement tick marks on left edge (subtle)
```

---

## Animation

### Spring Constants

```javascript
// Default spring
{ damping: 15, stiffness: 150, mass: 0.8 }

// Gentle (modals, large elements)
{ damping: 20, stiffness: 120, mass: 1 }

// Snappy (buttons, toggles)
{ damping: 12, stiffness: 200, mass: 0.6 }
```

### Timing

```
fast: 150ms   - Button states
normal: 250ms - Transitions
slow: 400ms   - Page transitions
```

---

## Glass Effects

### Light Mode Glass

```
backgroundColor: rgba(248, 251, 253, 0.85)
borderColor: rgba(74, 144, 217, 0.12)
borderWidth: 1
backdropBlur: 20
```

### Dark Mode Glass

```
backgroundColor: rgba(26, 58, 92, 0.85)
borderColor: rgba(126, 200, 227, 0.15)
borderWidth: 1
backdropBlur: 20
```

---

## Do's and Don'ts

### DO

- Use the limited blue palette consistently
- Apply negative letter-spacing to large text
- Use light font weights (300) for hero numbers
- Create depth with translucent layers and subtle borders
- Add blueprint grid overlays for texture
- Use subtle glow effects for active states

### DON'T

- Use random accent colors (orange, green, purple for UI)
- Apply heavy drop shadows
- Use gradients on buttons
- Mix font weights inconsistently
- Use emojis anywhere
- Show demo/simulation UI with bright colors in production

---

## Beginner vs Advanced Mode

### Beginner Mode
- Higher opacity surfaces (more solid feel)
- Simplified data display
- Larger touch targets
- More generous spacing
- Hidden technical details

### Advanced Mode
- More transparent layers
- Blueprint grid more visible
- Technical data exposed
- Denser information display
- Monospace for addresses/hashes

Both modes share the same color palette and typography - only density differs.

---

## Accessibility

- **Contrast**: 4.5:1 minimum for text
- **Touch targets**: 44x44px minimum
- **Focus indicators**: 2px azure outline
- **Motion**: Respect reduced motion preferences
- **Color**: Never color-only states, always include icons/text
