const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');
const activeWin = require('active-win');

class WebsiteBlocker {
  constructor(dataDir) {
    this.dataDir = dataDir;
    this.configFile = path.join(dataDir, 'blocked-sites.json');
    this.blockedSites = this.loadBlockedSites();
    this.checkInterval = null;
    this.warningWindow = null;
  }

  loadBlockedSites() {
    if (fs.existsSync(this.configFile)) {
      try {
        return JSON.parse(fs.readFileSync(this.configFile, 'utf8'));
      } catch (error) {
        console.error('Error loading blocked sites:', error);
      }
    }
    
    // Default blocked sites
    return [
      'youtube.com',
      'www.youtube.com',
      'instagram.com',
      'www.instagram.com',
      'facebook.com',
      'www.facebook.com',
      'twitter.com',
      'www.twitter.com',
      'reddit.com',
      'www.reddit.com',
      'tiktok.com',
      'www.tiktok.com'
    ];
  }

  saveBlockedSites() {
    try {
      fs.writeFileSync(this.configFile, JSON.stringify(this.blockedSites, null, 2));
    } catch (error) {
      console.error('Error saving blocked sites:', error);
    }
  }

  async checkActiveWindow() {
    try {
      const win = await activeWin();
      
      if (win) {
        const title = win.title.toLowerCase();
        
        // Check if any blocked site is in the window title
        for (const site of this.blockedSites) {
          if (title.includes(site.toLowerCase().replace('www.', ''))) {
            this.showBlockWarning(site);
            this.closeWindow(win);
            break;
          }
        }
      }
    } catch (error) {
      console.error('Error checking active window:', error);
    }
  }

  showBlockWarning(site) {
    const { BrowserWindow } = require('electron');
    
    if (this.warningWindow && !this.warningWindow.isDestroyed()) {
      return; // Warning already showing
    }
    
    this.warningWindow = new BrowserWindow({
      width: 400,
      height: 200,
      frame: false,
      alwaysOnTop: true,
      webPreferences: {
        nodeIntegration: true,
        contextIsolation: false
      }
    });
    
    this.warningWindow.loadFile('src/renderer/warning.html');
    
    this.warningWindow.webContents.on('did-finish-load', () => {
      this.warningWindow.webContents.send('show-warning', site);
    });
    
    // Auto close after 3 seconds
    setTimeout(() => {
      if (this.warningWindow && !this.warningWindow.isDestroyed()) {
        this.warningWindow.close();
      }
    }, 3000);
  }

  closeWindow(win) {
    // This is platform-specific
    const platform = process.platform;
    
    if (platform === 'darwin') {
      // macOS - use AppleScript to close window
      const script = `tell application "${win.owner.name}" to close window 1`;
      exec(`osascript -e '${script}'`, (error) => {
        if (error) {
          console.error('Error closing window:', error);
        }
      });
    } else if (platform === 'win32') {
      // Windows - use taskkill (more aggressive, closes entire app)
      // For better control, would need Windows-specific APIs
      console.log('Window blocking detected on Windows');
    }
  }

  start() {
    console.log('Starting website blocker...');
    
    // Check active window every 1 minute (60 seconds)
    this.checkInterval = setInterval(() => {
      this.checkActiveWindow();
    }, 60000);
    
    // Also do initial check
    this.checkActiveWindow();
  }

  stop() {
    console.log('Stopping website blocker...');
    if (this.checkInterval) {
      clearInterval(this.checkInterval);
    }
  }

  getBlockedSites() {
    return this.blockedSites;
  }

  addBlockedSite(site) {
    if (!this.blockedSites.includes(site)) {
      this.blockedSites.push(site);
      this.saveBlockedSites();
      return true;
    }
    return false;
  }

  removeBlockedSite(site) {
    const index = this.blockedSites.indexOf(site);
    if (index > -1) {
      this.blockedSites.splice(index, 1);
      this.saveBlockedSites();
      return true;
    }
    return false;
  }
}

module.exports = WebsiteBlocker;
