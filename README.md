# EduPal - AI-Powered Offline Learning Assistant

EduPal is an innovative offline-first mobile application that provides AI-powered educational assistance using local LLM inference. The project consists of a React Native mobile app with offline capabilities and a FastAPI backend for reference.

## 🚀 Features

### Mobile App (Offline-First)
- **AI Tutor Chat**: Interactive conversations with local LLM
- **Quiz Generation**: AI-powered quiz creation from any topic
- **Local Authentication**: User registration and login without internet
- **Memory System**: Persistent learning memory and notes
- **Offline LLM**: Local GGUF model inference (planned)
- **SQLite Database**: Local data persistence for all features

### Backend (Reference Implementation)
- **FastAPI Server**: RESTful API endpoints
- **PostgreSQL Database**: User data and conversation storage
- **JWT Authentication**: Secure user authentication
- **LLM Integration**: Gemma model integration (ONNX/GGUF)
- **OCR Support**: Image text extraction with pytesseract

## 📱 Project Structure

```
edupal/
├── edupal-mobile/          # React Native mobile app (main focus)
│   ├── screens/            # App screens and UI components
│   ├── services/           # Local services (auth, LLM, database)
│   ├── navigation/         # App navigation configuration
│   ├── components/         # Reusable UI components
│   └── assets/            # Images, icons, and static files
├── edupal-backend/         # FastAPI backend (reference)
│   ├── app/               # Backend application code
│   ├── models/            # Database models and schemas
│   └── data/              # Data files and uploads
└── docs/                  # Documentation and guides
```

## 🛠️ Technology Stack

### Mobile App
- **React Native** with Expo SDK 50
- **SQLite** (expo-sqlite) for local database
- **Local Authentication** with expo-crypto
- **React Navigation** for app navigation
- **AsyncStorage** for token management
- **Mock LLM Service** (transitioning to llama.cpp)

### Backend (Reference)
- **FastAPI** web framework
- **SQLAlchemy** ORM
- **PostgreSQL** database
- **JWT** authentication
- **Gemma LLM** integration
- **pytesseract** for OCR

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm
- Python 3.8+ (for backend)
- Android Studio (for mobile development)
- Git

### Mobile App Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/edupal.git
   cd edupal/edupal-mobile
   ```

2. **Install dependencies**
   ```bash
   npm install --legacy-peer-deps
   ```

3. **Start the development server**
   ```bash
   npx expo start --clear
   ```

4. **Run on device/emulator**
   - Install Expo Go on your phone and scan QR code
   - Or run: `npx expo run:android` for development build

### Backend Setup (Optional)

1. **Navigate to backend directory**
   ```bash
   cd edupal-backend
   ```

2. **Create virtual environment**
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

4. **Run the server**
   ```bash
   uvicorn run:app --reload
   ```

## 📋 Current Status

### ✅ Completed Features
- [x] Offline-first mobile app architecture
- [x] Local SQLite database setup
- [x] Local authentication system
- [x] Mock LLM service integration
- [x] AI tutor chat interface
- [x] Quiz generation system
- [x] User profile management
- [x] Navigation and UI components
- [x] OTA updates disabled for offline use

### 🔄 In Progress
- [ ] Real LLM integration (llama.cpp)
- [ ] GGUF model bundling/download
- [ ] Memory screen implementation
- [ ] Image solver functionality
- [ ] Quiz taking flow

### 📝 Planned Features
- [ ] Model management UI
- [ ] Performance optimization
- [ ] Error handling improvements
- [ ] Offline model download system

## 🧪 Testing

### Manual Testing
See [TESTING.md](edupal-mobile/TESTING.md) for comprehensive testing guide.

### Automated Testing
```bash
# Test the implementation
cd edupal-mobile
node test-implementation.js
```

## 🔧 Troubleshooting

See [TROUBLESHOOTING.md](edupal-mobile/TROUBLESHOOTING.md) for common issues and solutions.

## 📚 Documentation

- [STATUS.md](edupal-mobile/STATUS.md) - Current project status
- [TESTING.md](edupal-mobile/TESTING.md) - Testing guide
- [TROUBLESHOOTING.md](edupal-mobile/TROUBLESHOOTING.md) - Troubleshooting guide

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- React Native and Expo community
- FastAPI and Python community
- Open source LLM projects (llama.cpp, Gemma)
- Educational technology innovators

## 📞 Support

For support and questions:
- Create an issue on GitHub
- Check the troubleshooting guide
- Review the documentation files

---

**Note**: This is an offline-first application. The mobile app works completely without internet once set up, while the backend serves as a reference implementation for online features. 