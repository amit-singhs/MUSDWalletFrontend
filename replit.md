# BlueDollar

## Overview
BlueDollar is a dual-mode React Native mobile application for customers and merchants, built with Expo. It offers a **Customer Wallet Mode** for managing digital dollars (MUSD), viewing receipts, and processing refunds, and a **Merchant POS Mode** for accepting payments, issuing NFT receipts, and managing transactions. The application is local-first, requires no authentication, and stores all data on-device. Key features include a mode selector, user-selectable themes, NFT receipts, P2P marketplace, and a synchronous QR-based refund system. The project aims to deliver a streamlined, user-friendly digital payment experience for both consumers and businesses.

## User Preferences
Preferred communication style: Simple, everyday language.

## Configuration & Constants
- **Single Source of Truth**: App name and version defined in `constants/config.ts`
  - `APP_NAME = 'BlueDollar'` - Used throughout the app instead of hardcoding
  - `APP_VERSION = '1.0.0'` - Used in version displays and settings
- All screens import and use these constants to ensure consistency
- To change app name/version: Update only `constants/config.ts`, all screens automatically reflect the change

## System Architecture

### Frontend Architecture
**Framework & Core**: React Native with Expo SDK 54, supporting iOS, Android, and Web.
**Navigation**: React Navigation 7.x with native stack and bottom tabs.
**State Management**: React hooks and local component state.
**UI/UX**:
- Custom themed components with TypeScript, supporting light and dark modes.
- Reanimated 4.x for animations and React Native Gesture Handler for touch interactions.
- Modern Material Design 3 aesthetic with elevated headers, card-based layouts, and refined typography.
- WCAG 4.5:1 contrast compliance for buttons using MD3 "on" color tokens.
**Blueprint Design System**:
- Unified background with gradient and grid overlay.
- Specific color palette (navy, midnight, azure, cyan, ink, paper, frost, graphite).
- Glass-style cards with semi-transparent backgrounds.
- Consistent typography with '300' fontWeight for titles and specific color mappings for text.
- Applied across all application screens for both Wallet and POS modes.

### Dual-App Architecture
- **App Mode Selector**: Allows users to choose between Wallet and POS mode on first launch and switch via settings.
- **Separate Navigation**: `MainTabNavigator` for Wallet and `POSNavigator` for POS.
- **Shared VenmoTabBar**: Adaptive bottom navigation bar used by both modes.

### Display Modes
- **Wallet App**:
  - **Beginner Mode ("Digital Dollars")**: Simplified USD-centric view, hiding blockchain complexity. Features simplified Home screen, Activity screen, and settings.
  - **Advanced Mode ("BCH View")**: Displays BCH balances and blockchain transaction details with all settings visible.
- **POS App**:
  - **Stablecoin Mode (Beginner)**: Hides blockchain terminology, uses "Digital Receipt," and simplifies approval steps.
  - **Full Details Mode (Advanced)**: Shows all blockchain details including block numbers, UTXOs, and wallet addresses.

### Feature Specifications
**Balance & Transactions**: Gradient balance card, recent transactions, NFT receipt badges, quick actions.
**NFT Receipts**: On-chain receipt generation, searchable history, detailed views.
**Yield & Staking**:
  - **Beginner Mode ("Savings")**: Simplified savings experience with single option and friendly language.
  - **Advanced Mode ("Yield")**: Full three-pool experience with risk categorization, TVL, lock periods, and detailed staking information.
**Loyalty & Rewards**: Tiered system, progress tracking, merchant-specific coupons.
**Settings & Preferences**: Profile customization, mode switching, feature toggles.
**Stage 1 Onboarding (Conversational Questions)**:
  - 6-screen conversational flow that runs before wallet creation
  - Screens: Currency Selection → Devaluation Awareness → Pain Points → Dollar Frequency → Current Method (conditional) → Pivot
  - Auto-advance on single selections; multi-select (Pain Points) requires Continue button
  - Conditional skip: CurrentMethodScreen skipped if user has no pain points AND never needed dollars
  - Two Pivot variants: Version A ("What if you could hold dollars?") for users with pain points/dollar use; Version B for new users
  - Data persisted to AsyncStorage for later personalization
  - Files: `utils/onboardingData.ts`, `navigation/Stage1OnboardingNavigator.tsx`, `screens/onboarding/stage1/*`
**Onboarding Flow (Wallet Creation)**:
  - **Simple Mode ("Digital Dollars")**: Story-driven narrative with 5 illustrated screens explaining digital dollars.
  - **Advanced Mode ("I know what crypto is")**: Seed phrase generation and blockchain education.
**POS Onboarding**: Role-based tutorials for Owners and Employees.
**Synchronous Refund System**: POS-based system for immediate, physical-store refunds via QR scan.
**P2P Marketplace**: Peer-to-peer trading system for MUSD with local currency featuring bidirectional offer architecture:
  - **Bidirectional Trading**: Users can either CREATE offers or TAKE existing offers on both BUY and SELL sides
  - **BUY MUSD Flow**: Browse sell offers (take) OR create buy offer (list your rate and wait for sellers)
  - **SELL MUSD Flow**: Browse buy offers (take) OR create sell offer (list your MUSD for sale)
  - **Navigation**: MarketplaceScreen → action modals → BuyOffersScreen/SellOffersScreen/CreateOfferScreen
  - **Screens**: `BuyOffersScreen` (shows SELL offers), `SellOffersScreen` (shows BUY offers), `CreateOfferScreen` (supports both types via `offerType` param)
  - **Features**: Market stats, trade management, escrow, rating system, trader requirements, qualification filtering

### POS Refund Flow
**Rolling Cash Register (P2SH Smart Contract)**: Uses Token-Based Access Control (TBAC) with Badge NFTs (CashTokens) for authorization.
**QR-Based Refund System**:
1. Employee scans customer's NFT receipt QR.
2. Receipt data auto-populates.
3. Authorization via Badge NFT (Employee, Manager, Owner) based on refund limit.
4. Over-limit refunds trigger a QR-based manager approval flow.
**Badge NFT Access Control**: Configurable limits and velocity constraints for Employee, Manager, and Owner badges.
**UTXO Transaction Model**: Refund transactions require a Vault UTXO (stablecoin) and an Auth UTXO (staff Badge NFT).
**Vault State Tracking**: Tracks balance, last refund block height, and velocity lock status.
**QR Manager Approval Flow**: Manager scans an approval QR to contribute their Badge NFT for over-limit refunds, with a 5-minute expiry.
**Vault Management**: Hot wallet for active refunds, cold wallet for secure storage, sweep function, and daily allowance reset.

### Wallet Core Integration (Selene.cash)
**Architecture**: Vendored BCH wallet core from Selene.cash open-source project.
**Directory Structure**:
- `/wallet-core/`: Extracted Selene services (HdNodeService, ElectrumService, types)
- `/wallet-adapter/`: React Native bridge layer (StorageService, WalletClient facade)
- `/hooks/useWallet.ts`: React hook for consuming wallet state
- `/contexts/WalletContext.tsx`: Provider for wallet state management

**Platform Compatibility**:
- **Native (iOS/Android via Expo Go)**: Full BCH wallet functionality using @bitauth/libauth, bip39, and @electrum-cash/network
- **Web**: Stub implementation only - native crypto libraries incompatible with web bundler
- Platform detection via `Platform.OS === 'web'` prevents native module loading on web

**Key Services**:
- `HdNodeService`: HD wallet derivation and key management
- `ElectrumService`: Electrum server connections for balance/transaction queries
- `StorageService`: Async storage (wallet list) and secure storage (seeds/keys)
- `WalletClient`: Facade exposing init(), createWallet(), getBalance(), sendTransaction()

**Current Status**: WalletContext fully integrated with wallet-adapter on native platforms. Real wallet features (create wallet, sync balance, receive addresses) work on iOS/Android via Expo Go. Web uses demo mode with mock data. Transaction sending uses demo mode pending wallet-adapter enhancement.

**Screen Integration**:
- `HomeScreen`: Uses real balance from WalletContext on native; fallback to AppContext on web
- `ReceiveScreen`: Uses real wallet address from WalletContext on native; fallback to demo on web  
- `SendScreen`: Uses real balance display from WalletContext; transaction sending uses demo mode
- `ScanScreen`: Real expo-camera QR scanning on native; simulation on web

### System Design Choices
**Error Handling**: Top-level `ErrorBoundary`.
**Platform-Specifics**: iOS blur effects, haptics, SF Symbols; Android edge-to-edge, adaptive icons; Web single-page application output.
**Development Configuration**: Path aliases, ESLint, Prettier, strict TypeScript, React Compiler, Expo New Architecture support.

## External Dependencies

### Core Framework
- `Expo SDK 54`
- `React 19.1.0`
- `React Native 0.81.5`

### Navigation
- `@react-navigation/native 7.x`
- `@react-navigation/bottom-tabs 7.x`
- `@react-navigation/native-stack 7.x`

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
- `expo-clipboard`

### Keyboard & Safe Areas
- `react-native-keyboard-controller 1.18`
- `react-native-safe-area-context 5.6`
- `react-native-screens 4.16`

### Development Tools
- `TypeScript 5.9`
- `ESLint 9.x`
- `Prettier 3.6`
- `babel-plugin-module-resolver`