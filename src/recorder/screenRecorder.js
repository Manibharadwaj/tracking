const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');

class ScreenRecorder {
  constructor(dataDir) {
    this.dataDir = dataDir;
    this.recordingsDir = path.join(dataDir, 'recordings');
    this.screenshotsDir = path.join(dataDir, 'screenshots');
    this.isRecording = false;
    this.currentRecording = null;
    this.recordingProcess = null;
    this.screenshotInterval = null;
    this.todayRecorded = this.checkTodayRecording();
    
    if (!fs.existsSync(this.recordingsDir)) {
      fs.mkdirSync(this.recordingsDir, { recursive: true });
    }
    if (!fs.existsSync(this.screenshotsDir)) {
      fs.mkdirSync(this.screenshotsDir, { recursive: true });
    }
    
    // Start screenshot capture
    this.startScreenshotCapture();
  }

  checkTodayRecording() {
    const today = new Date().toISOString().split('T')[0];
    const metadataFile = path.join(this.recordingsDir, 'recordings.json');
    
    if (fs.existsSync(metadataFile)) {
      const recordings = JSON.parse(fs.readFileSync(metadataFile, 'utf8'));
      return recordings.some(r => r.startTime.startsWith(today));
    }
    return false;
  }

  async startRecording() {
    if (this.isRecording) {
      return { success: false, message: 'Already recording' };
    }
    
    if (this.todayRecorded) {
      return { success: false, message: 'You have already recorded today. Recording is limited to once per day.' };
    }

    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `recording-${timestamp}.mp4`;
    const filepath = path.join(this.recordingsDir, filename);
    
    this.currentRecording = {
      filename,
      filepath,
      startTime: new Date().toISOString(),
      duration: 0
    };

    const platform = process.platform;

    try {
      if (platform === 'darwin') {
        // macOS - use ffmpeg with avfoundation
        // Note: Requires ffmpeg to be installed
        const command = `ffmpeg -f avfoundation -i "1:0" -r 30 -vcodec libx264 -preset ultrafast -crf 28 "${filepath}"`;
        
        this.recordingProcess = exec(command, (error, stdout, stderr) => {
          if (error && !error.killed) {
            console.error('Recording error:', error);
          }
        });
        
      } else if (platform === 'win32') {
        // Windows - use ffmpeg with gdigrab
        const command = `ffmpeg -f gdigrab -framerate 30 -i desktop -vcodec libx264 -preset ultrafast -crf 28 "${filepath}"`;
        
        this.recordingProcess = exec(command, (error, stdout, stderr) => {
          if (error && !error.killed) {
            console.error('Recording error:', error);
          }
        });
      }

      this.isRecording = true;
      
      // Update duration every second
      this.durationInterval = setInterval(() => {
        if (this.currentRecording) {
          this.currentRecording.duration++;
        }
      }, 1000);

      return { 
        success: true, 
        message: 'Recording started',
        recording: this.currentRecording 
      };
      
    } catch (error) {
      console.error('Error starting recording:', error);
      return { 
        success: false, 
        message: 'Failed to start recording. Make sure ffmpeg is installed.' 
      };
    }
  }

  async stopRecording() {
    if (!this.isRecording) {
      return { success: false, message: 'Not recording' };
    }

    try {
      // Stop the recording process
      if (this.recordingProcess) {
        this.recordingProcess.kill('SIGINT'); // Graceful stop for ffmpeg
      }

      if (this.durationInterval) {
        clearInterval(this.durationInterval);
      }

      const recording = { ...this.currentRecording };
      recording.endTime = new Date().toISOString();

      this.isRecording = false;
      this.currentRecording = null;
      this.recordingProcess = null;

      // Save recording metadata
      const metadataFile = path.join(this.recordingsDir, 'recordings.json');
      let recordings = [];
      
      if (fs.existsSync(metadataFile)) {
        recordings = JSON.parse(fs.readFileSync(metadataFile, 'utf8'));
      }
      
      recordings.push(recording);
      fs.writeFileSync(metadataFile, JSON.stringify(recordings, null, 2));
      
      this.todayRecorded = true;

      return { 
        success: true, 
        message: 'Recording stopped',
        recording 
      };
      
    } catch (error) {
      console.error('Error stopping recording:', error);
      return { success: false, message: 'Failed to stop recording' };
    }
  }

  startScreenshotCapture() {
    // Capture screenshot every 20 seconds
    this.screenshotInterval = setInterval(() => {
      this.captureScreenshot();
    }, 20000);
    
    // Capture first screenshot immediately
    this.captureScreenshot();
  }

  captureScreenshot() {
    const platform = process.platform;
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `screenshot-${timestamp}.png`;
    const filepath = path.join(this.screenshotsDir, filename);
    
    try {
      if (platform === 'darwin') {
        // macOS - use screencapture
        exec(`screencapture -x "${filepath}"`, (error) => {
          if (error) {
            console.error('Screenshot error:', error);
          }
        });
      } else if (platform === 'win32') {
        // Windows - use ffmpeg
        exec(`ffmpeg -f gdigrab -framerate 1 -i desktop -frames:v 1 "${filepath}"`, (error) => {
          if (error) {
            console.error('Screenshot error:', error);
          }
        });
      }
    } catch (error) {
      console.error('Error capturing screenshot:', error);
    }
  }

  getStatus() {
    return {
      isRecording: this.isRecording,
      currentRecording: this.currentRecording,
      todayRecorded: this.todayRecorded
    };
  }
  
  getRecordings() {
    const metadataFile = path.join(this.recordingsDir, 'recordings.json');
    if (fs.existsSync(metadataFile)) {
      return JSON.parse(fs.readFileSync(metadataFile, 'utf8'));
    }
    return [];
  }
  
  getScreenshots() {
    try {
      const files = fs.readdirSync(this.screenshotsDir);
      return files.filter(f => f.endsWith('.png')).map(f => ({
        filename: f,
        filepath: path.join(this.screenshotsDir, f),
        timestamp: f.replace('screenshot-', '').replace('.png', '')
      }));
    } catch (error) {
      return [];
    }
  }

  stop() {
    if (this.isRecording) {
      this.stopRecording();
    }
    if (this.screenshotInterval) {
      clearInterval(this.screenshotInterval);
    }
  }
}

module.exports = ScreenRecorder;
