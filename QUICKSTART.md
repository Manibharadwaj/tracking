# Quick Start Guide

## 🚀 Get Started in 3 Steps

### 1. Install FFmpeg (for screen recording)
```bash
brew install ffmpeg
```

### 2. Run the App
```bash
npm start
```

### 3. Start Tracking!
The app will automatically start tracking your activities. Explore the features:

## 📱 Features Overview

### Dashboard (Home)
- See your daily statistics
- View top apps and websites
- Track active time and mouse movements
- Auto-refreshes every 10 seconds

### Website Blocker
- **Pre-configured blocks**: YouTube, Instagram, Facebook, Twitter, Reddit, TikTok
- **Add custom sites**: Enter any website URL to block
- **Automatic blocking**: App detects and closes blocked sites
- **Visual warnings**: Get notified when you try to access blocked content

### Screen Recorder
- **One-click recording**: Start/stop with a button
- **Duration tracking**: See how long you've been recording
- **Auto-save**: Recordings saved automatically
- **Location**: Find recordings in the app data folder

### Timeline
- **Detailed history**: See every app and website you used
- **Timestamps**: Know exactly when you used each app
- **Reverse chronological**: Most recent activities first

## 🎯 Tips for Best Results

1. **Grant Permissions** (macOS):
   - Go to System Preferences > Security & Privacy
   - Allow "Activity Tracker" for Screen Recording and Accessibility

2. **Keep App Running**:
   - Minimize to system tray
   - Tracking only works when app is running

3. **Export Data Regularly**:
   - Click "Export Data" on Dashboard
   - Choose JSON or CSV format
   - Save for your records

4. **Customize Blocked Sites**:
   - Add sites that distract you
   - Remove sites when needed
   - Changes take effect immediately

## 🔧 Troubleshooting

**App won't start?**
- Make sure Node.js is installed: `node --version`
- Reinstall dependencies: `npm install`

**Screen recording not working?**
- Install FFmpeg: `brew install ffmpeg`
- Check permissions in System Preferences

**Website blocking not working?**
- Works best with Chrome, Firefox, Safari
- Make sure you enter the full domain (e.g., youtube.com)

## 📊 Understanding Your Data

### Active Time
- Time when you're actively using your computer
- Calculated based on app usage

### Mouse Movements
- Tracks how active you are
- Higher number = more active

### Apps vs Websites
- **Apps**: All applications (browsers, editors, etc.)
- **Websites**: Only sites visited in browsers

## 🎨 Keyboard Shortcuts

- `Cmd/Ctrl + R` - Refresh dashboard
- `Cmd/Ctrl + Q` - Quit app

## 📁 Data Location

Your data is stored locally:
- **macOS**: `~/Library/Application Support/activity-tracker/tracking-data/`
- **Windows**: `%APPDATA%/activity-tracker/tracking-data/`

## 🔒 Privacy

- ✅ All data stays on your computer
- ✅ No internet connection required
- ✅ No data sent to servers
- ✅ You have full control

## 🎉 You're All Set!

Start using the app and boost your productivity! 🚀
