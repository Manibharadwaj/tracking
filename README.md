# Activity Tracker - Desktop App

A comprehensive desktop application for tracking your daily activities, blocking distracting websites, and recording your screen. Built with Electron for cross-platform support (Mac & Windows).

## Features

### 📊 Activity Tracking
- **Application Usage**: Track which apps you use and for how long
- **Website Visits**: Monitor websites visited through browsers
- **Mouse Activity**: Track mouse movements and clicks
- **Timeline View**: See a detailed timeline of your activities
- **Data Export**: Export your data as JSON or CSV

### 🚫 Website Blocker
- Block distracting websites (YouTube, Instagram, Facebook, etc.)
- Add/remove blocked sites easily
- Automatic detection and blocking when you try to access blocked sites
- Visual warning when accessing blocked content

### 🎥 Screen Recording
- Record your entire screen activity
- Start/stop recording with one click
- Automatic file management
- Duration tracking

### 📈 Dashboard
- Real-time statistics
- Top applications and websites
- Active time tracking
- Beautiful, modern UI

## Installation

### Prerequisites

1. **Node.js** (v16 or higher)
   ```bash
   # Check if installed
   node --version
   ```

2. **FFmpeg** (for screen recording)
   
   **macOS:**
   ```bash
   brew install ffmpeg
   ```
   
   **Windows:**
   Download from [ffmpeg.org](https://ffmpeg.org/download.html) and add to PATH

### Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Run the app:**
   ```bash
   npm start
   ```

3. **Development mode (with DevTools):**
   ```bash
   npm run dev
   ```

## Building for Distribution

### Build for macOS:
```bash
npm run build:mac
```

### Build for Windows:
```bash
npm run build:win
```

### Build for both:
```bash
npm run build
```

Built applications will be in the `dist` folder.

## Usage

### Activity Tracking
- Tracking starts automatically when you launch the app
- View real-time stats on the Dashboard
- Check the Timeline for detailed activity history
- Export data anytime using the Export button

### Website Blocking
1. Go to the "Website Blocker" tab
2. Enter a website URL (e.g., `youtube.com`)
3. Click "Add Site"
4. The app will now block access to that site

### Screen Recording
1. Go to the "Screen Recorder" tab
2. Click "Start Recording"
3. Your screen will be recorded
4. Click "Stop Recording" when done
5. Recordings are saved in the app's data folder

## Data Storage

All data is stored locally on your computer:
- **macOS**: `~/Library/Application Support/activity-tracker/tracking-data/`
- **Windows**: `%APPDATA%/activity-tracker/tracking-data/`

### Data Files:
- `activity-YYYY-MM-DD.json` - Daily activity logs
- `blocked-sites.json` - List of blocked websites
- `recordings/` - Screen recordings folder

## Permissions

### macOS
The app may request permissions for:
- **Screen Recording**: Required for screen recording feature
- **Accessibility**: Required for tracking active windows

Grant these in System Preferences > Security & Privacy

### Windows
- May require administrator privileges for some features
- Windows Defender might flag the app (add exception if needed)

## Troubleshooting

### Screen Recording Not Working
- Make sure FFmpeg is installed and in PATH
- Check permissions (macOS: System Preferences > Security & Privacy)

### Website Blocking Not Working
- Some browsers may require additional configuration
- Works best with Chrome, Firefox, Safari

### App Not Tracking
- Check that the app has necessary permissions
- Restart the app
- Check the data folder for logs

## Development

### Project Structure
```
tracking/
├── src/
│   ├── main.js                 # Main Electron process
│   ├── tracker/
│   │   └── activityTracker.js  # Activity tracking logic
│   ├── blocker/
│   │   └── websiteBlocker.js   # Website blocking logic
│   ├── recorder/
│   │   └── screenRecorder.js   # Screen recording logic
│   └── renderer/
│       ├── index.html          # Main UI
│       ├── warning.html        # Block warning UI
│       ├── styles.css          # Styles
│       └── app.js              # Renderer logic
├── package.json
└── README.md
```

### Technologies Used
- **Electron**: Cross-platform desktop framework
- **Node.js**: Backend runtime
- **active-win**: Active window detection
- **FFmpeg**: Screen recording
- **HTML/CSS/JavaScript**: UI

## Privacy

This app:
- ✅ Stores all data locally on your computer
- ✅ Does NOT send data to any server
- ✅ Does NOT require internet connection
- ✅ Does NOT collect personal information

## License

MIT License - feel free to use and modify!

## Contributing

Contributions are welcome! Feel free to:
- Report bugs
- Suggest features
- Submit pull requests

## Support

For issues or questions, please open an issue on GitHub.

---

**Stay focused and productive! 🚀**
# tracking
