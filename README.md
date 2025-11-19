# One Leveling

A gamified task management mobile application inspired by the "Solo Leveling" webtoon/anime. Transform your daily tasks into quests, earn experience points (XP), and level up as you complete your objectives.

## 🎮 Features

### Core Functionality
- **Quest System**: Create, edit, and manage tasks as "quests" with customizable XP rewards
- **Leveling System**: Earn XP from completed tasks and level up based on cumulative experience
- **Recurring Quests**: Support for daily, weekly, or specific date-based recurring tasks
- **Task Management**: 
  - Priority levels (low, medium, high)
  - Estimated duration tracking
  - Due time reminders
  - Scheduled dates
- **Daily Goals**: Set and track daily XP and task completion targets
- **Quest History**: Complete history of all completed quests with XP earned
- **Progress Tracking**: Visual progress bars showing level progression and daily goal completion

### User Experience
- **Modern UI**: System-style interface with dark/light theme support
- **Smooth Animations**: Powered by React Native Reanimated for fluid interactions
- **Haptic Feedback**: Tactile feedback for better user interaction
- **Cross-Platform**: Works on iOS, Android, and Web

## 🛠️ Tech Stack

- **Framework**: [Expo](https://expo.dev) ~54.0.24
- **Runtime**: React Native 0.81.5 with React 19.1.0
- **Language**: TypeScript 5.9.2
- **Navigation**: Expo Router 6.0.15 (file-based routing)
- **State Management**: React Context API
- **Storage**: AsyncStorage for local data persistence
- **Animations**: React Native Reanimated 4.1.1
- **UI Components**: Custom system components with theme support
- **Date Handling**: date-fns 4.1.0
- **Notifications**: React Native Toast Message

## 📋 Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Expo CLI (optional, can use npx)
- For iOS development: Xcode and CocoaPods
- For Android development: Android Studio and Android SDK

## 🚀 Getting Started

### Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd oneleveling
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm start
   # or
   npx expo start
   ```

### Running on Different Platforms

- **iOS Simulator**: 
  ```bash
   npm run ios
   # or press 'i' in the Expo CLI
   ```

- **Android Emulator**: 
  ```bash
   npm run android
   # or press 'a' in the Expo CLI
   ```

- **Web Browser**: 
  ```bash
   npm run web
   # or press 'w' in the Expo CLI
   ```

- **Physical Device**: 
  - Install Expo Go app from App Store (iOS) or Play Store (Android)
  - Scan the QR code displayed in the terminal or Expo DevTools

## 📁 Project Structure

```
oneleveling/
├── app/                    # Expo Router file-based routing
│   ├── (tabs)/            # Tab navigation screens
│   │   ├── index.tsx      # Home screen (quest list)
│   │   └── settings.tsx   # Settings and profile
│   ├── history.tsx        # Quest history screen
│   ├── task.tsx          # Task creation/editing screen
│   └── _layout.tsx       # Root layout
├── components/            # Reusable UI components
│   ├── ui/               # System UI components
│   │   ├── SystemCard.tsx
│   │   ├── SystemButton.tsx
│   │   ├── SystemText.tsx
│   │   └── SystemProgressBar.tsx
│   └── ...
├── contexts/             # React Context providers
│   └── AppContext.tsx    # Main app state management
├── hooks/                # Custom React hooks
│   ├── use-color-scheme.ts
│   └── use-theme-color.ts
├── types/                # TypeScript type definitions
│   └── index.ts
├── utils/                # Utility functions
│   └── storage.ts        # AsyncStorage operations
├── constants/            # App constants and themes
├── assets/               # Images, fonts, and other assets
├── app.json              # Expo configuration
├── eas.json              # EAS Build configuration
└── package.json          # Dependencies and scripts
```

## 🎯 Key Concepts

### Quest System
Tasks are referred to as "quests" throughout the app. Each quest can:
- Award XP upon completion
- Have recurrence patterns (daily, weekly, or specific date)
- Include priority levels and time estimates
- Track completion history

### Leveling System
- XP is earned by completing quests
- Levels are calculated based on cumulative total XP
- Progress bars show advancement toward the next level
- Daily XP resets at midnight (local time)

### Daily Goals
- Set daily targets for XP and task completion
- Track progress throughout the day
- Visual indicators show goal completion status

## 🧪 Development

### Available Scripts

- `npm start` - Start the Expo development server
- `npm run android` - Run on Android emulator/device
- `npm run ios` - Run on iOS simulator/device
- `npm run web` - Run in web browser
- `npm run lint` - Run ESLint to check code quality
- `npm run reset-project` - Reset to blank project template

### Code Style

The project uses:
- **ESLint** with Expo's recommended configuration
- **TypeScript** with strict mode enabled
- Consistent naming conventions (PascalCase for components, camelCase for functions)

### Adding New Features

1. Create components in `components/` directory
2. Add types to `types/index.ts` if needed
3. Update `contexts/AppContext.tsx` for new state management
4. Add screens in `app/` directory following Expo Router conventions
5. Update storage utilities in `utils/storage.ts` for persistence

## 📦 Building for Production

### Using EAS Build

This project is configured for [EAS Build](https://docs.expo.dev/build/introduction/). Build profiles are defined in `eas.json`:

- **Development**: Development client build
- **Preview**: Internal distribution build (APK)
- **Production**: Production build (App Bundle for Android)

To build:

```bash
# Install EAS CLI
npm install -g eas-cli

# Login to Expo
eas login

# Build for Android
eas build --platform android --profile production

# Build for iOS
eas build --platform ios --profile production
```

### Local Builds

For local builds, use Expo's build commands or eject to bare workflow (not recommended unless necessary).

## 🔧 Configuration

### App Configuration
Edit `app.json` to customize:
- App name, slug, and version
- Bundle identifiers
- Icons and splash screens
- Permissions and plugins

### EAS Configuration
Edit `eas.json` to configure:
- Build profiles
- Environment variables
- Build settings

## 📱 Platform-Specific Notes

### iOS
- Requires Xcode for local development
- Bundle identifier: `com.oneleveling.app`
- Supports tablets

### Android
- Edge-to-edge display enabled
- Package name: `com.oneleveling.app`
- Predictive back gesture disabled

### Web
- Static output mode
- Responsive design for various screen sizes

## 🐛 Troubleshooting

### Common Issues

1. **Metro bundler cache issues**:
   ```bash
   npx expo start --clear
   ```

2. **Node modules issues**:
   ```bash
   rm -rf node_modules
   npm install
   ```

3. **iOS build issues**:
   ```bash
   cd ios
   pod install
   cd ..
   ```

4. **Android build issues**:
   - Ensure Android SDK is properly configured
   - Check that JAVA_HOME is set correctly

## 🤝 Contributing

Contributions are welcome! Please follow these guidelines:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is private. All rights reserved.

## 🙏 Acknowledgments

- Inspired by the "Solo Leveling" webtoon/anime series
- Built with [Expo](https://expo.dev) and [React Native](https://reactnative.dev)
- UI components inspired by system design patterns

## 📞 Support

For issues, questions, or suggestions, please open an issue on the repository.

---

**Version**: 1.0.0  
**Last Updated**: 2024
