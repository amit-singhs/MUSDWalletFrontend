# MUSD Wallet - Material Design 3 Guidelines

## Architecture & Navigation

### Auth & Data
- **Local-first**: No authentication, on-device storage only
- **Profile**: User-selectable mode (Customer/Merchant), avatar (1 circular geometric preset), display name, preferences

### Navigation: Bottom Tabs (5) + FAB
**Customer Mode**:
1. Home | 2. Receipts | 3. **Send** (FAB) | 4. Loyalty | 5. Settings

**Merchant Mode**:
1. Home | 2. Sales | 3. **Request** (FAB) | 4. Analytics | 5. Settings

---

## Screen Specifications

### Safe Area Insets
- **With tab bar**: Bottom = tabBarHeight + 24px
- **Without tab bar**: Bottom = insets.bottom + 24px
- **Transparent header**: Top = headerHeight + 24px
- **Default header**: Top = 24px
- **Modals**: Top = 16px, Bottom = insets.bottom + 24px

---

## Customer Screens

### 1. Home (Customer)
**Header** (transparent):
- Left: Mode badge chip ("Customer")
- Center: MUSD wordmark
- Right: Notification bell icon

**Content** (scrollable):
- **Balance Card** (elevated surface, not gradient):
  - Large balance "$1,247.85" (Display Medium)
  - Secondary text "Balance in MUSD" (Caption)
  - Optional BCH value (Mode 2, Body)
  - Optional APY pill (Savings ON, accent green)
- **Quick Actions** (3 elevated buttons in row): Receive, Send, Scan QR
- **Recent Transactions** (list, last 5): merchant initial circle, name, amount, date, NFT badge (small circle)

### 2. Receipts (Customer)
**Header**: Title "Receipts" | Right: Filter icon, Export icon

**Content** (scrollable list):
- Persistent search bar (8px radius, surface tint)
- Grouped cards (merchant/date toggle in filter)
- Receipt card: merchant circle, name, amount, date, NFT badge, View/Share icons
- Swipe: Left = Share, Right = Delete

### 3. Send (Modal)
**Header**: Close | "Send Payment" | Scan QR icon

**Form** (scrollable):
- Recipient input (paste icon inside)
- Amount input (large, centered, Body Large)
- USD equivalent (auto-calc, Caption, secondary color)
- Memo field (optional, collapsed by default)
- Recent addresses (chips)
- Toggle: "Issue NFT receipt" (ON default, Material switch)
- **Submit** (fixed bottom, elevated): "Send $XX.XX" (Primary button)

### 4. Receive (Modal)
**Header**: Close | "Receive Payment"

**Content** (centered, not scrollable):
- QR code (elevated card, 16px padding, 12px radius)
- Reusable address (copy icon)
- Privacy badge (shield icon, "Enhanced privacy", Caption)
- Optional amount field (updates QR live)
- Share button (secondary, bottom)

### 5. Receipt Detail
**Header**: Back | Merchant name | Share icon

**Content** (scrollable):
- NFT visual (elevated card, merchant color from hash)
- Transaction details (card): amount, date, merchant, TX ID (truncated, copy icon)
- Blockchain badge (verified checkmark, accent color)
- Related coupons section (if any)
- Actions (outlined buttons): Request Refund, Contact Merchant, Export

### 6. Loyalty (Customer)
**Header** (transparent): "Loyalty & Rewards" | Filter icon

**Content** (scrollable):
- **Tier Card** (elevated): badge, progress bar, benefits list
- **Active Coupons** (horizontal scroll): elevated cards, discount %, expiry countdown, merchant
- **Rewards Programs** (list): merchant logo, points/stamps progress
- **Flash Sales** (if active): time-limited offers, countdown
- **Referral** (card): code, share button, "2 friends joined"

---

## Merchant Screens

### 7. Home (Merchant)
**Header** (transparent):
- Left: Mode badge ("Merchant")
- Center: MUSD wordmark
- Right: Settings gear icon

**Content** (scrollable):
- **Today's Summary** (elevated card):
  - Total sales (Display Medium)
  - Transaction count (Body)
  - Average ticket (Body)
- **Quick Actions** (2 buttons): Request Payment, Issue Coupon
- **Recent Sales** (list, last 5): customer ID (anonymized), amount, time, NFT status

### 8. Sales (Merchant)
**Header**: Title "Sales History" | Right: Filter icon, Export icon

**Content** (scrollable list):
- Date range selector (chips)
- Sales cards: customer ID, amount, time, NFT badge, Refund/View actions
- Total for period (sticky footer)

### 9. Request Payment (Modal)
**Header**: Close | "Request Payment"

**Form** (scrollable):
- Amount input (large, centered)
- Description field (optional)
- Customer ID/scan (optional, for loyalty link)
- Toggle: "Attach coupon" (OFF default)
- QR code preview (auto-generated)
- **Submit** (fixed bottom): "Generate Request" (Primary button)

### 10. Analytics (Merchant)
**Header**: Title "Analytics" | Right: Date range picker

**Content** (scrollable):
- **Overview Cards** (3 in row): Sales, Customers, Avg Ticket
- **Sales Chart** (elevated card, weekly/monthly toggle)
- **Top Categories** (horizontal bar chart)
- **Customer Retention** (donut chart)
- **Popular Times** (heatmap visualization)

---

## Shared Screen

### 11. Settings
**Header**: Title "Settings" | Right: (none)

**Sections** (grouped list):
- **Profile**: Avatar (tappable), display name, mode switch (Customer ⇄ Merchant)
- **Display**: Dark mode toggle, Language
- **Features**: Savings Mode (show APY), Auto NFT receipts, Show BCH (Mode 2 only)
- **Privacy**: Reusable addresses status, biometric lock
- **Merchant Tools** (if merchant mode): Receipt branding, coupon defaults
- **About**: Version, Help Center, Privacy Policy, Terms

---

## Design System (Material Design 3)

### Color Palette
```
Primary: #0000EE | Primary Container: #E0E7FF
Accent: #4F92FD | Accent Container: #E8F2FF
Surface: #FFFFFF | Surface Variant: #F5F5F7
Background: #FAFAFA
On Primary: #FFFFFF | On Surface: #1C1B1F
Outline: #79747E | Outline Variant: #CAC4D0
Success: #10B981 | Warning: #F59E0B | Error: #DC2626
```

### Elevation (Shadows)
```
Level 1 (Cards): offset(0,1), opacity 0.05, radius 2, color #1C1B1F
Level 2 (Buttons): offset(0,2), opacity 0.08, radius 4, color #1C1B1F
Level 3 (Modals): offset(0,4), opacity 0.10, radius 8, color #1C1B1F
Level 4 (FAB): offset(0,6), opacity 0.12, radius 12, color #1C1B1F
```

### Typography (Inter/System)
```
Display Medium: 24px/32px, Semibold
Title Large: 20px/28px, Medium
Body Large: 16px/24px, Regular
Body: 14px/20px, Regular
Caption: 12px/16px, Regular
Button: 16px/24px, Medium
```

### Spacing & Radius
```
Spacing: xs:4 | sm:8 | md:12 | lg:16 | xl:24 | 2xl:32
Radius: sm:8 | md:12 | lg:16 | xl:24 | full:9999
```

---

## Components

### Primary Button
- BG: #0000EE | Text: #FFFFFF | Radius: 12px | Height: 48px
- Pressed: Opacity 0.85, Elevation Level 2
- Floating: Elevation Level 2

### Secondary Button (Outlined)
- BG: transparent | Text: #0000EE | Border: 1.5px #0000EE
- Radius: 12px | Height: 48px
- Pressed: BG #E0E7FF

### Elevated Card
- BG: #FFFFFF | Elevation Level 1 | Radius: 12px | Padding: 16px
- Pressed (if tappable): BG #F5F5F7, Elevation Level 2

### Balance Card (Customer)
- BG: #FFFFFF | Elevation Level 2 | Radius: 16px | Padding: 24px
- Border: 1px #E0E7FF (subtle primary tint)

### Input Field
- BG: #F5F5F7 | Border: none | Radius: 8px | Height: 48px
- Padding: 12px 16px | Font: Body Large
- Focus: Border 2px #0000EE, BG #FFFFFF

### FAB (Floating Action Button)
- Size: 56×56px | BG: #0000EE | Icon: #FFFFFF (Feather)
- Position: Bottom center, 16px above tab bar
- Elevation Level 4 | Pressed: Scale 0.95

### Badges
- **NFT**: 20px circle, merchant hash color, 2px white border
- **Tier**: Pill (Silver: #E5E7EB/#6B7280, Gold: #FCD34D/#92400E), Height 24px, Padding 4×12
- **Mode**: Chip in header, 32px height, primary container color

### Chips (Filter/Category)
- BG: #F5F5F7 | Text: #1C1B1F | Radius: 8px | Height: 32px
- Selected: BG #E0E7FF, Text #0000EE
- Pressed: Opacity 0.9

---

## Interaction Patterns

1. **Touchables**: Pressed state = opacity 0.85 or BG change + subtle elevation increase
2. **Swipe actions**: Share (left, blue), Delete (right, red)
3. **Pull-to-refresh**: All list screens
4. **Modals**: Slide up from bottom, 24px top radius
5. **Success feedback**: Green checkmark animation (1s)
6. **Toggles**: Material Design 3 switch component
7. **Tabs**: Animated underline indicator
8. **Loading**: Circular progress indicator (primary color)

---

## Assets to Generate

1. **Avatar**: 1 circular geometric icon (primary blue gradient)
2. **Merchant Circles**: 5 letter badges (Coffee, Gas, Grocery, Restaurant, Online) with soft background tints
3. **NFT Receipts**: 5 minimal patterns (subtle geometric, merchant-specific color from hash)

---

## Accessibility

- Min touch: 44×44px
- Contrast: 4.5:1 minimum (WCAG AA)
- Dynamic type support
- Icon labels: "Send payment", "Notification bell", etc.
- Amount screen readers: "$1,247.85" → "One thousand two hundred forty-seven dollars and eighty-five cents"
- Toggle states: icon + text, not color-only
- Focus indicators: 2px outline (#0000EE) on keyboard navigation

---

## Critical Rules

✅ **DO**: Use elevated surfaces with subtle shadows  
❌ **DON'T**: Use harsh gradients or flat AI-style backgrounds

✅ **DO**: White text on #0000EE primary buttons  
❌ **DON'T**: Use low-contrast combinations

✅ **DO**: Feather icons consistently  
❌ **DON'T**: Use emojis

✅ **DO**: Auto-calculate USD equivalents  
❌ **DON'T**: Show BCH in Mode 1 (default)

✅ **DO**: Material Design 3 elevation system  
❌ **DON'T**: Mix elevation styles or use drop shadows inconsistently