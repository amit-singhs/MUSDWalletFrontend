# MUSD Wallet

## Overview

MUSD Wallet is a dual-mode React Native mobile application built with Expo, serving both customers and merchants. It offers a **Customer Wallet Mode** for managing digital dollars (MUSD), viewing receipts, and processing refunds, and a **Merchant POS Mode** for accepting payments, issuing NFT receipts, and managing transactions. The application is local-first, requiring no authentication, and stores all data on-device. It features a mode selector on first launch, allowing users to choose their experience, and supports user-selectable themes (Light, Dark, System). The project aims to provide a streamlined, user-friendly digital payment experience with robust features for both consumers and businesses.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Core**: React Native with Expo SDK 54, supporting iOS, Android, and Web. Utilizes React 19.1.0 and React Native 0.81.5.
**Navigation**: React Navigation 7.x with native stack and bottom tabs, managed via a single `NavigationContainer`.
**State Management**: Relies on React hooks and local component state.
**UI/UX**:
- Custom themed components with TypeScript.
- Reanimated 4.x for smooth animations and React Native Gesture Handler for touch interactions.
- Consistent theme system with centralized constants for colors, spacing, typography, and shadows, supporting light and dark modes.
- Custom screen wrappers (`ScreenScrollView`, `ScreenFlatList`) handle safe areas and insets.
- **Theming**: User-selectable Light, Dark, and System themes with persistence via AsyncStorage. `useTheme` hook adapts to user preference or system setting.
- **UI Design**: Wallet app redesigned to match POS app's modern Material Design 3 aesthetic, including elevated headers, card-based layouts, and refined typography.
- **Button Contrast**: Implemented MD3 "on" color tokens and `colorOverride` prop for `ThemedText` to ensure WCAG 4.5:1 contrast compliance in buttons.

**Blueprint Design System**:
- **BlueprintBackground Component** (`components/BlueprintBackground.tsx`): Unified background with gradient and grid overlay, applied at App.tsx root level wrapping entire application.
- **Blueprint Colors**: navy #0A4A7D, midnight #1A5C95, azure #4A90D9, cyan #7EC8E3, ink #0A1628, paper #F8FBFD, frost #B8DCF0, graphite #6B8299.
- **Grid Pattern**: 24px spacing with View-based lines, subtle opacity (6% dark mode, 10% light mode).
- **Glass-style Cards**: Semi-transparent backgrounds that allow grid to show through.
  - Dark mode: rgba(26, 92, 149, 0.4) with rgba(126, 200, 227, 0.25) border.
  - Light mode: rgba(248, 251, 253, 0.85) with rgba(74, 144, 217, 0.2) border.
- **Typography**: Titles use fontWeight '300' with letterSpacing -0.5 for refined blueprint aesthetic. All text uses BlueprintColors for theme-appropriate contrast.
  - Primary text: isDark ? BlueprintColors.paper : BlueprintColors.ink
  - Secondary text: isDark ? BlueprintColors.frost : BlueprintColors.graphite
- **Consistent Application**: Applied to entire app including:
  - App loading state (blueprint gradient instead of white)
  - AppModeSelector
  - All Wallet onboarding screens (9 screens)
  - All Wallet main screens (HomeScreen, ReceiptsScreen, SendScreen, ReceiveScreen, ScanScreen, LoyaltyScreen, SettingsScreen)
  - All Wallet detail screens (NFTDetailScreen, ReceiptDetailScreen, PaymentScreen, CustomerRefundQRScreen, RefundScanScreen)
  - All Wallet settings screens (SeedPhraseBackupScreen, SeedPhraseVerifyBackupScreen)
  - All POS onboarding screens (8 screens)
  - All POS main screens (POSDashboardScreen, POSOwnerDashboardScreen, POSPaymentScreen, POSTransactionsScreen, POSSettingsScreen)
  - All POS refund screens (POSRefundScreen, POSScanReceiptScreen, POSRefundDetailsScreen, POSRefundConfirmationScreen, POSManagerApprovalScreen)
  - All POS other screens (POSReceiptDetailsScreen, POSEmployeeCashRegisterScreen)

**Dual-App Architecture**:
- Features an App Mode Selector on first launch.
- Separate navigation flows (`MainTabNavigator` for Wallet, `POSNavigator` for POS) persist across sessions.
- Users can switch modes from settings, with a dedicated floating dev control for quick access.
- **Shared VenmoTabBar**: Both apps use the same "vent bulb interface" bottom navigation bar with a circular center button. The component auto-detects wallet vs POS routes and adapts icon mappings and center button navigation accordingly.

**Display Modes**:
- **Wallet App**:
  - **Beginner Mode** ("Digital Dollars"): Simplified USD-centric view, hiding blockchain complexity.
    - **Home Screen**: Hero balance card, single primary "Receive Money" CTA when empty, dual Receive/Send buttons with balance. "More actions" link reveals bottom sheet.
    - **Activity Teaser**: Single latest transaction row on Home that links to full Activity screen.
    - **Activity Screen**: Tab renamed to "Activity" (from "Receipts"). Simplified rows with icon, merchant, amount, relative time.
    - **Settings Screen**: Shows only essential options (Appearance, Security, Experience, App Mode). Advanced sections hidden.
    - **Backup Modal**: Replaces inline nudge. Appears when user has funds but hasn't backed up. Dismissible with "Remind Me Later" (persisted to AsyncStorage).
  - **Advanced Mode** ("BCH View"): Shows BCH balances and blockchain transaction details. All Settings sections visible.
- **POS App** (separate `posViewMode` state):
  - **Stablecoin Mode** (Beginner): Hides blockchain terminology (P2SH, UTXO, blocks, covenant, wallet addresses). Shows time-based cooldowns, "Digital Receipt" instead of "NFT Receipt", simplified approval steps.
  - **Full Details Mode** (Advanced): Shows all blockchain details including block numbers, UTXO explainers, covenant references, and wallet addresses.
  - Display mode toggle available in POS Settings with persistence via AsyncStorage (`@musd_pos_view_mode`).

### Feature Specifications

**Balance & Transactions**: Gradient balance card, recent transaction list with merchant categorization, NFT receipt badges, and quick actions (Receive, Send, Scan).
**NFT Receipts**: On-chain receipt generation, searchable history, detailed views, and verification badges.
**Yield & Staking**: Dual-mode experience based on display mode:
  - **Beginner Mode ("Savings")**: Simplified single-option savings with friendly language. Tab shows "Savings" label. Hero card displays "Start Growing Your Money" or current savings amount. Single "Start Saving" CTA uses stable (low-risk) pool behind the scenes. Hides APY percentages, TVL, risk badges, and technical jargon. Simple "Add to Savings" modal without risk warnings.
  - **Advanced Mode ("Yield")**: Full three-pool experience: Stable Yield 4.5% APY, Growth Pool 8.2% APY, Alpha Vault 15.5% APY. Tab shows "Yield" label. Risk-based categorization with LOW/MEDIUM/HIGH badges, TVL values, lock periods (none, 7 days, 30 days), first-time risk acknowledgment modal, and detailed staking information.
**Loyalty & Rewards**: Tiered loyalty system, progress tracking, merchant-specific coupons, and points-based programs (accessible from Settings).
**Settings & Preferences**: Profile customization, mode switching, feature toggles, and display preferences.
**Onboarding Flow**: Two distinct flows based on user preference:
  - **Simple Mode ("Digital Dollars")**: Story-driven narrative onboarding with 5 illustrated question/answer screens:
    1. "What exactly is a digital dollar?" - Digital phone illustration
    2. "Where does my money live?" - Wallet storage illustration
    3. "How do I get digital dollars?" - QR receiving illustration
    4. "How do I send money?" - Sending flow illustration
    5. "What if I lose my phone?" - Backup protection illustration
  - Uses `StoryMoment` component with professional 4:3 illustrations, animated question/answer pattern, reduced-motion accessibility support, and BlueprintColors palette
  - Illustrations stored in `attached_assets/generated_images/` with liquid glass aesthetic (navy/midnight gradients, azure/cyan highlights)
  - **Advanced Mode ("I know what crypto is")**: Seed phrase generation, blockchain education screens
**POS Onboarding**: Comprehensive tutorial system for POS users with role-based paths (Owner/Employee) and mode-specific content (Stablecoin/BCH). Accessible from POS Settings under "Help & Tutorial" section via modal. Owner path covers payment acceptance, settlement, records, refunds, campaigns, and loyalty programs. Employee path covers payment processing and refund procedures.
**Synchronous Refund System**: POS-based system where merchants generate a QR for customer scanning, enabling immediate, physical-store refunds and NFT transfers.

### POS Refund Flow

**Rolling Cash Register (P2SH Smart Contract)**:
The refund system uses a Token-Based Access Control (TBAC) architecture where authority flows from holding Badge NFTs (CashTokens) rather than just private key signatures.

**QR-Based Refund System**:
1. **Receipt Scanning**: Employee taps "Refunds" on POS dashboard to open QR scanner screen
2. **NFT Receipt Scan**: Employee scans customer's NFT receipt QR code from their wallet app
3. **Refund Details**: Receipt data auto-populates (amount, items, customer address)
4. **Authorization Path**:
   - Within badge limit: Process with Auth UTXO (wallet containing Badge NFT)
   - Over limit: Generate QR code for manager to contribute their Manager Badge NFT

**Badge NFT Access Control** (BADGE_CONFIG in AppContext):
- **Employee Badge** (orange #F59E0B): $50 refund limit, 10-block velocity constraint
- **Manager Badge** (blue #3B82F6): $500 refund limit, no velocity limit
- **Owner Badge** (purple #8B5CF6): Unlimited refunds, full vault access
- Badge type persists via AsyncStorage with key `@musd_badge_type`
- Badge selector available in POS Settings for demo/testing

**UTXO Transaction Model**:
Refund transactions require two inputs:
1. **Vault UTXO**: P2SH smart contract containing stablecoin
2. **Auth UTXO**: Staff wallet containing their Badge NFT

**Vault State Tracking**:
- `balance`: Covenant-protected vault balance
- `lastRefundBlockHeight`: Block height of last refund (for velocity tracking)
- `currentBlockHeight`: Current block height
- `isVelocityLocked`: Whether employee is in velocity cooldown
- `blocksUntilUnlock`: Blocks remaining until next refund available

**QR Manager Approval Flow**:
- Employee initiates over-limit refund → QR code generated with approval request
- QR contains: approval ID, receipt ID, amount, customer address, timestamp, expiry
- Manager scans QR → contributes their Auth UTXO (Manager Badge) → authorizes transaction
- 5-minute expiry on approval requests
- Cryptographic approval ID generated using expo-crypto

**Key Screens**:
- `POSScanReceiptScreen`: Camera-style QR scanner with animated scan line
- `POSRefundDetailsScreen`: Shows receipt details, velocity cooldown timer, badge limits
- `POSManagerApprovalScreen`: Generates approval QR, shows UTXO contribution flow, countdown

**Vault Status Card**:
- Dashboard shows vault balance and covenant protection status
- Displays employee velocity limits and cooldown timer
- Shows badge-specific refund capacity

**Vault Management**:
- **Hot Wallet**: Active refund funds with daily allowance limits
- **Cold Wallet**: Secure storage for swept funds
- **Sweep Function**: Moves hot wallet balance to cold storage
- **Daily Allowance Reset**: Restores daily refund capacity

### System Design Choices

**Error Handling**: Top-level `ErrorBoundary` for graceful fallback UI and detailed error reporting in development.
**Platform-Specifics**:
- **iOS**: Blur effects for navigation headers and tab bars, haptic feedback support, SF Symbols.
- **Android**: Edge-to-edge display, adaptive icons.
- **Web**: Single-page application output, fallback for platform-specific features.
**Development Configuration**: Path aliases (`@/`), ESLint, Prettier, strict TypeScript, React Compiler, and Expo New Architecture support.

## External Dependencies

### Core Framework
- `Expo SDK 54`
- `React 19.1.0`
- `React Native 0.81.5`

### Navigation
- `@react-navigation/native 7.x`
- `@react-navigation/bottom-tabs 7.x`
- `@react-navigation/native-stack 7.x`
- `@react-navigation/elements 2.x`

### UI & Animations
- `react-native-reanimated 4.1`
- `react-native-gesture-handler 2.28`
- `expo-linear-gradient`
- `expo-blur`
- `expo-glass-effect`
- `@expo/vector-icons`

### Platform Integration
- `expo-image`
- `expo-splash-screen`
- `expo-status-bar`
- `expo-haptics`
- `expo-symbols`
- `expo-system-ui`
- `expo-web-browser`
- `expo-linking`
- `expo-crypto`

### Keyboard & Safe Areas
- `react-native-keyboard-controller 1.18`
- `react-native-safe-area-context 5.6`
- `react-native-screens 4.16`

### Development Tools
- `TypeScript 5.9`
- `ESLint 9.x`
- `Prettier 3.6`
- `babel-plugin-module-resolver`