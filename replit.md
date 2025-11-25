# MUSD Wallet

## Overview

MUSD Wallet is a dual-mode React Native mobile application built with Expo that serves both customers and merchants. The app provides two distinct experiences:
- **Customer Wallet Mode**: For managing digital dollars (MUSD), viewing receipts, and processing refunds
- **Merchant POS Mode**: For accepting payments, issuing NFT receipts, and managing transactions

The application features a mode selector on first launch, allowing users to choose their preferred experience. Both modes share the same visual design and theme system but have completely separate navigation flows and features. The application is local-first with no authentication required, storing all data on-device.

## Recent Changes (November 25, 2025)

### Theme Preference System
- **User-Selectable Themes**: Added Light, Dark, and System theme options across both Wallet and POS apps
- **AppContext Integration**: Added `themePreference` state ('light' | 'dark' | 'system') with persistence via AsyncStorage (`@musd_theme_preference`)
- **useTheme Hook Update**: Modified to respect user preference - when 'system' is selected, follows device color scheme; otherwise uses the explicit preference
- **Settings UI**: Both apps have an "Appearance" section with visual theme selector showing sun/moon/smartphone icons
- **Immediate Switching**: Theme changes apply instantly without app restart

### Header Spacing Fix Across All Apps
- **Root Cause**: POS screens used opaque headers (with `backgroundColor: theme.surface`) while wallet screens used transparent headers via `getCommonScreenOptions`. Opaque headers already reserve layout space, so adding `paddingTop: headerHeight` from `useScreenInsets` created double spacing.
- **Solution**: Updated POSNavigator to use transparent headers via `getCommonScreenOptions` for all stack navigators, ensuring consistent behavior with the wallet app.
- **POSTransactionsScreen Refactor**: Changed from nested View+ScreenFlatList structure to root-level ScreenScrollView with proper container View inside.
- **Architecture Principle**: Transparent headers allow content behind them (requiring paddingTop offset), opaque headers push content down automatically (no extra padding needed).

### Wallet App Redesign to Match POS App
- **BalanceCard**: Replaced gradient with elevated primary-colored header, added status dot indicator, optional quick action buttons
- **QuickActions**: Card-based tile layout matching POS dashboard, 48x48 circular icon backgrounds, consistent typography (14px, weight 500)
- **TransactionItem**: Card wrapper with elevation, refined badge sizing (6x6 dots), improved typography alignment
- **SettingsSection**: Card-wrapped sections like POS settings, 20px icons with subtle backgrounds, proper dividers
- **HomeScreen**: Restructured with header status indicator, stats card, section headers with badges
- **SettingsScreen**: Profile card, app mode switching section, consistent logout styling

### Material Design 3 Button Contrast Fix
- **Added MD3 "on" color tokens**: theme.ts now includes onPrimary, onPrimaryContainer, onSecondary, onSecondaryContainer, onSurface, onSurfaceVariant tokens for proper text-on-surface contrast
- **ThemedText colorOverride prop**: Added colorOverride prop that supersedes all internal color logic (lightColor, darkColor, type-based colors)
- **Button component improvements**:
  - Uses ThemedText for all string children to maintain consistent typography
  - Recursively processes children to apply colorOverride to nested ThemedText components
  - Applies color prop to Feather icons
  - Uses theme tokens (theme.onPrimary, theme.onSecondaryContainer, theme.primary) for all button variants
- **Contrast ratios**: Light mode primary buttons use #FFFFFF on #0000EE, dark mode uses #002266 on #94B9FF for WCAG 4.5:1 compliance

### Layout and UX Fixes
- **POS Dashboard Layout**: Fixed responsive tile grid using percentage-based widths (`width: 48%`) with `justifyContent: space-between` for proper 2-column layout on all screen sizes
- **App Switcher Redesign**: FloatingAppSwitcher now switches directly by calling `setAppMode(targetMode)` without confirmation dialog or going through mode selector
- **Dev Control Styling**: App switcher styled as distinct dev control with dark semi-transparent background, orange DEV badge, and dashed border
- **Theme Standardization**: Updated POSNavigator, POSSettingsScreen, POSPaymentScreen to use shared Colors palette from theme.ts instead of hard-coded hex values
- **Consistent Tab Bars**: Both navigators now use blur effect tab bars on iOS with theme-based colors

### Technical Notes
- Never use `Dimensions.get('window')` at module level - causes layout failures on iOS. Use `useWindowDimensions()` hook inside component
- FloatingAppSwitcher requires `pointerEvents="box-none"` on parent View to allow touch events through to underlying content
- Tile grids should use percentage widths with `justifyContent: space-between` instead of `flexBasis` + `gap` which can cause overflow
- Button component now uses ThemedText with colorOverride for text children to ensure consistent typography and contrast

## Recent Changes (November 24, 2025)

### Dual-App Architecture Implementation
- **App Mode Selector**: Created initial screen for choosing between Wallet and POS modes
- **Separated Navigation**: RootNavigator routes to MainTabNavigator (wallet) or POSNavigator (POS)
- **Complete POS App**: Built merchant-facing app with Dashboard, Payment, Transactions, Settings
- **Mode Persistence**: App mode stored in AsyncStorage (@musd_app_mode) and persists across sessions
- **Mode Switching**: Users can switch between modes from Settings screen in each app
- **Fixed Touch Handling**: Resolved Card component touch issues by passing onPress directly to Card
- **Single NavigationContainer**: Refactored to use single NavigationContainer for better navigation state

## Recent Changes (November 23, 2025)

### Two-Branch Onboarding Flow
- **Preference Selection First**: Users now choose their experience level on the first screen
- **Simplified Flow**: For users selecting "I just want access to Digital Dollar"
  - No seed phrase backup required
  - Focus on digital payments and receipt management
  - Shows coupon and reward system benefits
  - 5 screens total (Preference → Welcome → PurchaseFlow → CouponRewards → GetStarted)
- **Crypto Flow**: For users selecting "I know what crypto is"
  - Full seed phrase generation and verification
  - Blockchain concepts explained
  - NFT receipt education
  - 7 screens total (Preference → Welcome → SeedPhrase → SeedVerify → DigitalDollars → NFTReceipts → GetStarted)

### POS-Based Synchronous Refund System
- **Removed Async Request System**: Eliminated all async refund request/approval infrastructure
- **Merchant QR Generation**: Created MerchantRefundQRScreen for merchants to generate refund QR codes
- **Customer QR Scanning**: Created RefundScanScreen with mock scanner (no camera required for prototype)
- **Synchronous Flow**: Customer physically returns to store → Merchant generates QR → Customer scans → NFT transfers → Immediate refund
- **Mock Implementation**: Uses simulated QR scanning with 2-second delay for prototype testing
- **Navigation Integration**: Added "Refunds" section in Settings with both customer and merchant options

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework**: React Native with Expo SDK 54
- **Platform Support**: iOS, Android, and Web
- **Navigation**: React Navigation 7.x with native stack and bottom tabs
- **State Management**: React hooks and local component state (no global state management library)
- **UI Components**: Custom themed components with TypeScript support
- **Animations**: Reanimated 4.x for smooth, performant animations
- **Gestures**: React Native Gesture Handler for touch interactions

**Component Structure**:
- Modular component architecture with reusable UI elements (Button, Card, ThemedText, ThemedView)
- Custom screen wrappers (ScreenScrollView, ScreenFlatList, ScreenKeyboardAwareScrollView) that handle safe areas and insets
- Specialized components for domain features (BalanceCard, TransactionItem, ReceiptCard, CouponCard)

**Navigation Architecture**:
- Bottom tab navigator with 4 main tabs (Home, Receipts, Loyalty, Settings)
- Floating Action Button (FAB) for quick Send access
- Stack navigators within each tab for screen hierarchy
- Modal presentation for Send/Receive screens
- Shared screen options with blur effects on iOS

### Theme System

**Design Token Architecture**:
- Centralized theme constants in `constants/theme.ts`
- Light and dark color schemes with automatic switching
- Consistent spacing scale (xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 24)
- Typography system with predefined text styles (h1-h4, body, small, link)
- Border radius values (sm: 8, md: 12, lg: 16, full: 9999)
- Shadow presets (small, medium, large)

**Theme Hook**:
- `useTheme()` hook provides current theme and dark mode status
- Platform-specific color scheme detection (with web hydration support)
- Automatic theme propagation through component tree

### Display Modes

**Beginner Mode** ("Digital Dollars"):
- Simplified USD-centric view
- Hides blockchain complexity
- Focus on dollar amounts

**Advanced Mode** ("BCH View"):
- Shows BCH balances alongside USD
- Displays blockchain transaction details
- More technical information exposed

### Feature Modules

**Balance & Transactions**:
- Gradient balance card with optional APY display (savings mode)
- Recent transaction list with merchant categorization
- NFT receipt badges on transactions
- Quick actions (Receive, Send, Scan)

**NFT Receipts**:
- On-chain receipt generation for transactions
- Searchable receipt history
- Detailed receipt view with transaction hash
- Verification badges for blockchain-confirmed receipts

**Loyalty & Rewards**:
- Tiered loyalty system (Silver, Gold, Platinum)
- Progress tracking toward next tier
- Merchant-specific coupon management
- Points-based rewards programs

**Settings & Preferences**:
- Profile customization (avatar, display name)
- Mode switching (Beginner/Advanced)
- Feature toggles (Savings Mode, Auto NFT Receipts)
- Display preferences

### Error Handling

**Error Boundary Pattern**:
- Top-level ErrorBoundary component wraps entire app
- Graceful error fallback UI with restart capability
- Development mode shows detailed error information in modal
- Production mode shows user-friendly error messages

### Platform-Specific Considerations

**iOS**:
- Blur effects for navigation headers
- Tab bar blur with safe area insets
- Haptic feedback support

**Android**:
- Edge-to-edge display enabled
- Predictive back gesture disabled
- Adaptive icon with background/foreground/monochrome variants

**Web**:
- Single-page application output
- Fallback for platform-specific features (e.g., keyboard handling)
- Hydration-safe color scheme detection

### Development Configuration

**Module Resolution**:
- Path alias `@/` points to project root
- Babel module resolver for clean imports
- TypeScript path mapping for type support

**Code Quality**:
- ESLint with Expo configuration
- Prettier for code formatting
- Strict TypeScript mode enabled

**Experimental Features**:
- React Compiler enabled
- Expo New Architecture support

## External Dependencies

### Core Framework
- **Expo SDK 54**: Cross-platform framework and development tooling
- **React 19.1.0**: UI library with concurrent features
- **React Native 0.81.5**: Native platform rendering

### Navigation
- **@react-navigation/native 7.x**: Core navigation library
- **@react-navigation/bottom-tabs 7.x**: Bottom tab navigation
- **@react-navigation/native-stack 7.x**: Native stack navigation
- **@react-navigation/elements 2.x**: Shared navigation components

### UI & Animations
- **react-native-reanimated 4.1**: High-performance animations
- **react-native-gesture-handler 2.28**: Touch gesture handling
- **expo-linear-gradient**: Gradient backgrounds
- **expo-blur**: iOS/Android blur effects
- **expo-glass-effect**: Liquid glass visual effects
- **@expo/vector-icons**: Icon library (Feather icons)

### Platform Integration
- **expo-image**: Optimized image component
- **expo-splash-screen**: Splash screen management
- **expo-status-bar**: Status bar styling
- **expo-haptics**: Haptic feedback
- **expo-symbols**: SF Symbols support (iOS)
- **expo-system-ui**: System UI styling
- **expo-web-browser**: In-app browser
- **expo-linking**: Deep linking support

### Keyboard & Safe Areas
- **react-native-keyboard-controller 1.18**: Advanced keyboard handling
- **react-native-safe-area-context 5.6**: Safe area insets
- **react-native-screens 4.16**: Native screen optimization

### Development Tools
- **TypeScript 5.9**: Type safety
- **ESLint 9.x**: Code linting with Expo and Prettier configs
- **Prettier 3.6**: Code formatting
- **babel-plugin-module-resolver**: Path aliasing

### Data Storage (Future)
- Application is designed for local-first data storage
- No current database integration (uses mock data)
- Architecture supports future integration of local storage solution (e.g., AsyncStorage, SQLite, or IndexedDB for web)

### Blockchain Integration (Future)
- BCH (Bitcoin Cash) transaction support (mock implementation)
- NFT receipt minting capability (mock implementation)
- Transaction hash verification (mock implementation)
- Future integration points for blockchain SDK/API