# MUSD Wallet - Compact Design Guidelines

## Architecture & Navigation

### Auth & Data
- **Local-first**: No authentication required, all data stored on-device
- **Profile**: User avatar (1 geometric preset in Moria.money blue), display name, preferences

### Navigation: Bottom Tabs + FAB
1. **Home** - Balance & quick actions
2. **Receipts** - NFT receipt history
3. **Send** (Floating Action Button) - Core payment
4. **Loyalty** - Rewards & coupons
5. **Settings** - Preferences & modes

---

## Screen Specifications

### Common Layout Properties
- **Scrollable views**: Top inset = headerHeight + 24px, Bottom inset = tabBarHeight + 24px
- **Modal views**: Top inset = headerHeight + 16px, Bottom inset = insets.bottom + 16px

### 1. Home Screen
**Header** (transparent custom):
- Left: Mode badge ("Digital Dollars" / "BCH View")
- Center: MUSD logo
- Right: Notification bell

**Content**:
- **Balance Card** (gradient hero):
  - Large MUSD balance (DM Sans Bold)
  - "≈ $XX.XX USD" below
  - Optional BCH balance (Mode 2 only, gray)
  - Optional "+0.X% APY" (Savings Mode ON, green)
- **Quick Actions** (3 buttons): Receive, Send, Scan
- **Recent Transactions** (last 5): merchant, amount, date, NFT badge

### 2. Receipts Screen
**Header**: Title "Receipts" | Right: Filter, Export icons

**Content**:
- Persistent search bar
- Grouped list (by merchant/date, toggleable)
- Receipt cards: merchant logo, amount, date, NFT badge, Share/View actions

### 3. Send Screen (Modal)
**Header**: Cancel | "Send MUSD" | Scan QR

**Form**:
- Recipient address (paste button)
- Amount input (large, centered)
- USD equivalent (auto-calculated)
- Optional memo field
- Recent addresses suggestions
- Toggle: "Issue NFT receipt" (ON default)
- **Submit button** (fixed bottom, floating): "Send $XX.XX"

### 4. Receive Screen (Modal)
**Header**: Close | "Receive MUSD"

**Content**:
- Large QR code (centered card)
- Reusable address (copy button)
- "Enhanced privacy enabled" with shield icon
- Optional amount request (updates QR)
- Share button

### 5. Receipt Detail Screen
**Header**: Back | Merchant name | Share

**Content**:
- NFT visual (merchant branding)
- Transaction details: amount, date, merchant, TX ID (truncated, copy)
- Blockchain verified badge
- Related coupons (if any)
- Actions: Request refund, Contact merchant, Export

### 6. Loyalty Screen
**Header** (transparent): "Loyalty & Rewards" | Filter

**Content**:
- **Tier Status Card**: badge, progress bar, benefits
- **Active Coupons**: horizontal scroll, show discount %, expiry, merchant
- **Rewards Programs**: merchant list with points/stamps
- **Flash Sales**: time-limited offers
- **Referrals**: code with share button, rewards count

### 7. Settings Screen
**Sections**:
- **Profile**: Avatar (tappable), display name
- **Display Mode**: Toggle Mode 1/2 with descriptions
- **Features**: Savings Mode toggle (show APY), Auto NFT receipts, Show BCH (Mode 2)
- **Privacy**: Reusable addresses status
- **About**: Version, Learn more, Privacy/Terms links

---

## Design System

### Colors
```
Primary: #049FCE | Hover: #037FA8
Accent: #374151
Background: #FFFFFF | Surface: #F9FAFB
Text: #374151 | Secondary: #6B7280
Success: #10B981 | Warning: #F59E0B | Error: #EF4444
Border: #E5E7EB
```

### Typography (DM Sans)
```
Display Large: 32px Bold
Display Medium: 24px Bold
H1: 20px Semibold | H2: 18px Semibold
Body Large: 16px Regular | Body: 14px Regular
Caption: 12px Regular | Button: 16px Semibold
```

### Spacing
```
xs:4px | sm:8px | md:12px | lg:16px | xl:24px | 2xl:32px | 3xl:48px
```

### Border Radius
```
Small:8px | Medium:12px | Large:16px | Full:9999px
```

---

## Components

### Primary Button
- BG: #049FCE | Text: **#FFFFFF** (not black - legibility)
- Radius: 12px | Height: 48px | Font: 16px Semibold
- Pressed: Opacity 0.8, scale 0.98
- Shadow (floating): offset(0,2), opacity 0.10, radius 2

### Secondary Button
- BG: #FFFFFF | Text: #049FCE | Border: 2px #049FCE
- Radius: 12px | Height: 48px
- Pressed: BG #F0F9FF

### Card
- BG: #FFFFFF | Border: 1px #E5E7EB | Radius: 12px | Padding: 16px
- No shadow default | Pressed: BG #F9FAFB

### Balance Card (Hero)
- BG: Gradient #049FCE → #037FA8 | Text: #FFFFFF
- Radius: 16px | Padding: 24px
- Shadow: offset(0,4), opacity 0.08, radius 8

### Input Field
- BG: #FFFFFF | Border: 1px #E5E7EB | Radius: 8px
- Height: 48px | Padding: 12px 16px | Font: 16px Regular
- Focus: Border #049FCE 2px

### Badges
- **NFT Receipt**: 24px circle, merchant color (hash-generated), 2px white border, top-right on row
- **Tier**: Pill, Silver (BG #E5E7EB, Text #6B7280), Gold (BG #FCD34D, Text #92400E), Height 24px, Padding 4px 12px
- **Mode**: Small pill in header, Mode 1 (blue), Mode 2 (gray)

---

## Visual & Interaction Patterns

### Visual Rules
1. **Icons**: Feather icons only (@expo/vector-icons), **never emojis**
2. **Merchant logos**: 48px circles with first letter
3. **QR codes**: White card, 16px padding, subtle shadow
4. **Transaction rows**: 64px height, left icon, center text, right amount
5. **Countdowns**: Orange (#F59E0B) clock icon
6. **Privacy**: Shield + green checkmark

### Interactions
1. All touchables: Pressed states (opacity 0.8 or BG change)
2. **FAB (Send)**: 56px circle, #049FCE, white icon, shadow(0,2,0.10,2), bottom-center above tab bar
3. Pull-to-refresh: Home, Receipts
4. Swipe actions: Share (left), Delete (right) on receipts
5. Modals: Slide up, rounded top corners
6. Success: Green checkmark animation
7. Toggles: iOS-style, primary color ON

---

## Mock Data

### Assets (Generate)
- 1 geometric avatar (Moria.money blue)
- 5 merchant letter badges: Coffee Shop, Gas Station, Grocery Store, Restaurant, Online Store
- 5 NFT gradient backgrounds (subtle, merchant-specific)

### Data Values
- Balance: $1,247.85
- Transactions: 8 across merchants
- Coupons: 3 active
- Tier: Silver (80% to Gold)
- APY: 2.4%
- Referrals: 2

---

## Accessibility

- Min touch target: **44×44px**
- Contrast ratio: **4.5:1** minimum
- Dynamic type support
- All icons: accessible labels
- Monetary amounts: read as "X dollars Y cents"
- Toggle states: not color-only (icons/text)

---

## Critical Dos & Don'ts

✅ **DO**: Use white text on primary buttons  
❌ **DON'T**: Use black text on #049FCE (branding error)

✅ **DO**: Use Feather icons consistently  
❌ **DON'T**: Use emojis anywhere

✅ **DO**: Auto-calculate USD equivalents  
❌ **DON'T**: Require manual input

✅ **DO**: Default NFT receipts ON  
❌ **DON'T**: Hide this feature

✅ **DO**: Show BCH only in Mode 2  
❌ **DON'T**: Display by default in Mode 1