# StudyMate Assistant PWA 📚✨

A comprehensive personal schedule reminder agent for students with offline-first architecture and smart notifications. Built as a Progressive Web App (PWA) for cross-platform mobile and desktop support.

## 🌟 Features

### 📅 **Smart Scheduling**
- **Dashboard**: Real-time overview of today's classes, assignments, and notifications
- **Schedule Management**: Week/day view with drag-and-drop class scheduling
- **Assignment Tracking**: Priority-based task management with due date alerts

### 🎯 **Study Tools**
- **Pomodoro Timer**: 25-minute focused study sessions with break intervals
- **Study Session Tracking**: Progress monitoring and productivity scoring
- **Habit Tracker**: Build and maintain good study habits

### 🔔 **Smart Notifications**
- **Regular Task Reminders**: Automated reminders for recurring tasks
- **Weekend Time Extensions**: Automatically adjusts task duration on weekends
- **Offline Notifications**: Works without internet connection
- **Custom Messages**: Context-aware notification content

### 📱 **Mobile App Experience**
- **PWA Installation**: Install as native app on any device
- **Offline-First**: Full functionality without internet
- **Push Notifications**: Background reminders and alerts
- **App Shortcuts**: Quick access to Schedule, Study, and Tasks

### 🎨 **User Experience**
- **Responsive Design**: Optimized for mobile, tablet, and desktop
- **Accessibility**: Full keyboard navigation and screen reader support
- **Voice Assistant**: Speech-to-text for hands-free interaction
- **Modern UI**: Clean, intuitive interface with Tailwind CSS

## 🚀 Tech Stack

- **Frontend**: React 18 + TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **PWA**: Vite PWA Plugin + Workbox
- **Database**: IndexedDB for offline storage
- **Notifications**: Web Notifications API
- **Icons**: Lucide React
- **Date Handling**: date-fns

## 📦 Installation & Setup

### Prerequisites
- Node.js 16+ 
- npm or yarn

### Quick Start
```bash
# Clone the repository
git clone https://github.com/mach-hub-g1/Quick.git
cd Quick

# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## 📱 Deploy as Mobile App

### Option 1: PWA (Recommended)
1. Build the project: `npm run build`
2. Deploy the `dist/` folder to any hosting service
3. Users can install as app from their mobile browser

### Option 2: Native Android APK
```bash
# Install Capacitor
npm install @capacitor/core @capacitor/cli @capacitor/android

# Initialize Capacitor
npx cap init StudyMate com.studymate.app

# Add Android platform
npx cap add android

# Copy web assets and sync
npx cap copy && npx cap sync

# Open in Android Studio
npx cap open android
```

## 🏗️ Project Structure

```
src/
├── components/          # React components
│   ├── Dashboard.tsx    # Main dashboard view
│   ├── Schedule.tsx     # Schedule management
│   ├── StudySession.tsx # Pomodoro timer
│   ├── HabitTracker.tsx # Habit tracking
│   ├── RegularTaskReminder.tsx # Task reminders
│   └── ...
├── contexts/           # React contexts
│   ├── NotificationContext.tsx
│   └── ScheduleContext.tsx
├── services/           # Business logic
│   ├── database.ts     # IndexedDB wrapper
│   ├── notificationService.ts
│   └── reminderEngine.ts
├── types/              # TypeScript definitions
├── utils/              # Helper functions
└── hooks/              # Custom React hooks
```

## 🔧 Key Features Implementation

### Offline-First Architecture
- Uses IndexedDB for local data persistence
- Service Worker caches all app resources
- Background sync for notifications
- Works completely offline

### Smart Notifications
- Precise timing with Web Notifications API
- Context-aware custom messages
- Weekend time extensions (1-2 extra hours)
- Progress tracking with visual indicators

### Accessibility
- Full ARIA label support
- Keyboard navigation
- Screen reader compatibility
- Semantic HTML structure

## 📊 App Shortcuts

When installed as PWA, provides quick access to:
- **Schedule**: View today's classes and tasks
- **Study**: Start focused study session
- **Tasks**: Manage regular task reminders

## 🛠️ Development

### Available Scripts
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint
- `npm run type-check` - Run TypeScript compiler

### Environment Variables
Create `.env` file for configuration:
```env
VITE_APP_NAME=StudyMate Assistant
VITE_NOTIFICATION_PERMISSION=true
```

## 🎯 Future Enhancements

- [ ] Cloud sync for multi-device support
- [ ] Advanced analytics and insights
- [ ] Study group collaboration features
- [ ] Integration with calendar apps
- [ ] AI-powered study recommendations

## 📝 License

MIT License - see LICENSE file for details

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## 📞 Support

For support and questions:
- Create an issue on GitHub
- Check the [deployment guide](MOBILE_DEPLOYMENT.md)

---

**StudyMate Assistant** - Your intelligent study companion that works everywhere, even offline! 🎓📱