# 🔧 Troubleshooting Guide

## Common Issues and Solutions

### 1. npm install Fails with Dependency Conflicts

**Problem**: `ERESOLVE unable to resolve dependency tree`

**Solution**: Use the `--legacy-peer-deps` flag:
```bash
npm install --legacy-peer-deps
```

**Why this happens**: React Native and Expo projects often have complex dependency trees that can conflict with newer npm versions.

### 2. React Version Conflicts

**Problem**: React 19.0.0 conflicts with other packages

**Solution**: Use React 18.2.0 (compatible with Expo 50):
```json
{
  "react": "18.2.0",
  "react-native": "0.73.0"
}
```

### 3. Expo Version Issues

**Problem**: Expo packages not compatible

**Solution**: Use exact versions for Expo packages:
```json
{
  "expo": "~50.0.0",
  "expo-status-bar": "~1.10.0",
  "expo-file-system": "~16.0.0",
  "expo-sqlite": "~13.0.0"
}
```

### 4. Node.js Version Issues

**Problem**: Incompatible Node.js version

**Solution**: Use Node.js 18.x or 20.x (LTS versions):
```bash
# Check your Node version
node --version

# If needed, install Node.js 18.x or 20.x from nodejs.org
```

### 5. Cache Issues

**Problem**: Stale npm cache causing issues

**Solution**: Clear npm cache:
```bash
npm cache clean --force
npm install --legacy-peer-deps
```

### 6. Metro Bundler Issues

**Problem**: Metro bundler cache issues

**Solution**: Clear Metro cache:
```bash
npx expo start --clear
```

### 7. Android/iOS Build Issues

**Problem**: Platform-specific build failures

**Solution**: Clear platform-specific caches:
```bash
# For Android
cd android && ./gradlew clean && cd ..

# For iOS
cd ios && rm -rf build && cd ..
```

## Quick Fix Commands

### For npm install issues:
```bash
# Try these in order:
npm install --legacy-peer-deps
npm cache clean --force && npm install --legacy-peer-deps
rm -rf node_modules package-lock.json && npm install --legacy-peer-deps
```

### For Expo issues:
```bash
# Clear Expo cache
npx expo start --clear

# Reset Expo cache completely
npx expo r -c
```

### For React Native issues:
```bash
# Clear React Native cache
npx react-native start --reset-cache
```

## Environment Setup Checklist

- [ ] Node.js 18.x or 20.x installed
- [ ] npm 8.x or higher
- [ ] Expo CLI installed globally: `npm install -g @expo/cli`
- [ ] Android Studio (for Android development)
- [ ] Xcode (for iOS development, macOS only)
- [ ] Expo Go app on your phone

## Common Error Messages

| Error | Solution |
|-------|----------|
| `ERESOLVE unable to resolve dependency tree` | Use `--legacy-peer-deps` |
| `Metro bundler error` | Clear cache with `--clear` |
| `React version conflict` | Use React 18.2.0 |
| `Expo version mismatch` | Use exact Expo versions |
| `Platform build failed` | Clear platform cache |

## Getting Help

1. Check the [Expo documentation](https://docs.expo.dev/)
2. Check the [React Native documentation](https://reactnative.dev/)
3. Search existing issues on GitHub
4. Clear all caches and try again
5. Use the troubleshooting commands above

---

**Note**: Most issues can be resolved by using `--legacy-peer-deps` and clearing caches. This is normal for React Native/Expo projects. 