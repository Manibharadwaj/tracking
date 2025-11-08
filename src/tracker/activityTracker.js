const fs = require('fs');
const path = require('path');
const activeWin = require('active-win');

class ActivityTracker {
  constructor(dataDir) {
    this.dataDir = dataDir;
    this.trackingInterval = null;
    this.mouseInterval = null;
    this.currentData = {
      date: new Date().toISOString().split('T')[0],
      apps: {},
      websites: {},
      mouseClicks: 0,
      mouseMovements: 0,
      activeTime: 0,
      timeline: [],
      cursorPositions: []
    };
    this.lastMousePos = { x: 0, y: 0 };
    this.loadTodayData();
  }

  loadTodayData() {
    const today = new Date().toISOString().split('T')[0];
    const filePath = path.join(this.dataDir, `activity-${today}.json`);
    
    if (fs.existsSync(filePath)) {
      try {
        this.currentData = JSON.parse(fs.readFileSync(filePath, 'utf8'));
      } catch (error) {
        console.error('Error loading today data:', error);
      }
    }
  }

  saveData() {
    const today = new Date().toISOString().split('T')[0];
    const filePath = path.join(this.dataDir, `activity-${today}.json`);
    
    try {
      fs.writeFileSync(filePath, JSON.stringify(this.currentData, null, 2));
    } catch (error) {
      console.error('Error saving data:', error);
    }
  }

  async trackActivity() {
    try {
      const win = await activeWin();
      
      if (win) {
        const appName = win.owner.name;
        const windowTitle = win.title;
        
        // Track app usage
        if (!this.currentData.apps[appName]) {
          this.currentData.apps[appName] = {
            name: appName,
            timeSpent: 0,
            openCount: 1,
            windows: {}
          };
        }
        
        this.currentData.apps[appName].timeSpent += 60; // 60 seconds (1 minute) interval
        
        // Track window titles
        if (!this.currentData.apps[appName].windows[windowTitle]) {
          this.currentData.apps[appName].windows[windowTitle] = 0;
        }
        this.currentData.apps[appName].windows[windowTitle] += 60;
        
        // Detect websites from browser windows
        const websiteMatch = this.extractWebsite(windowTitle, appName);
        if (websiteMatch) {
          if (!this.currentData.websites[websiteMatch]) {
            this.currentData.websites[websiteMatch] = {
              url: websiteMatch,
              timeSpent: 0,
              visitCount: 1
            };
          }
          this.currentData.websites[websiteMatch].timeSpent += 60;
        }
        
        // Add to timeline
        this.currentData.timeline.push({
          timestamp: new Date().toISOString(),
          app: appName,
          window: windowTitle,
          website: websiteMatch
        });
        
        // Keep timeline manageable (last 1000 entries)
        if (this.currentData.timeline.length > 1000) {
          this.currentData.timeline = this.currentData.timeline.slice(-1000);
        }
        
        this.currentData.activeTime += 60;
      }
      
      this.saveData();
    } catch (error) {
      console.error('Error tracking activity:', error);
    }
  }

  extractWebsite(title, appName) {
    // Common browsers
    const browsers = ['Chrome', 'Firefox', 'Safari', 'Edge', 'Brave', 'Opera'];
    
    if (!browsers.some(b => appName.includes(b))) {
      return null;
    }
    
    // Try to extract domain from title
    const urlPattern = /(?:https?:\/\/)?(?:www\.)?([a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+)/;
    const match = title.match(urlPattern);
    
    if (match) {
      return match[1];
    }
    
    // Check for common site names in title
    const commonSites = ['youtube', 'instagram', 'facebook', 'twitter', 'reddit', 'github'];
    for (const site of commonSites) {
      if (title.toLowerCase().includes(site)) {
        return `${site}.com`;
      }
    }
    
    return null;
  }

  trackMouse() {
    try {
      // Track cursor position using Electron's screen module
      const { screen } = require('electron');
      const point = screen.getCursorScreenPoint();
      
      // Check if mouse moved
      if (point.x !== this.lastMousePos.x || point.y !== this.lastMousePos.y) {
        this.currentData.mouseMovements++;
        this.lastMousePos = { x: point.x, y: point.y };
        
        // Initialize cursorPositions if not exists
        if (!this.currentData.cursorPositions) {
          this.currentData.cursorPositions = [];
        }
        
        // Store cursor position every 10 movements to avoid too much data
        if (this.currentData.mouseMovements % 10 === 0) {
          this.currentData.cursorPositions.push({
            x: point.x,
            y: point.y,
            timestamp: new Date().toISOString()
          });
          
          // Keep only last 1000 positions
          if (this.currentData.cursorPositions.length > 1000) {
            this.currentData.cursorPositions = this.currentData.cursorPositions.slice(-1000);
          }
        }
      }
    } catch (error) {
      console.error('Error tracking mouse:', error);
    }
  }

  start() {
    console.log('Starting activity tracker...');
    
    // Track active window every 1 minute (60 seconds)
    this.trackingInterval = setInterval(() => {
      this.trackActivity();
    }, 60000);
    
    // Track mouse movements every 500ms for better accuracy
    this.mouseInterval = setInterval(() => {
      this.trackMouse();
    }, 500);
    
    // Initial track
    this.trackActivity();
  }

  stop() {
    console.log('Stopping activity tracker...');
    if (this.trackingInterval) {
      clearInterval(this.trackingInterval);
    }
    if (this.mouseInterval) {
      clearInterval(this.mouseInterval);
    }
    this.saveData();
  }

  getStats() {
    return {
      totalApps: Object.keys(this.currentData.apps).length,
      totalWebsites: Object.keys(this.currentData.websites).length,
      activeTime: this.currentData.activeTime,
      mouseClicks: this.currentData.mouseClicks,
      mouseMovements: this.currentData.mouseMovements
    };
  }

  getTodayActivity() {
    return this.currentData;
  }

  exportData(format = 'json') {
    const exportPath = path.join(this.dataDir, `export-${Date.now()}.${format}`);
    
    if (format === 'json') {
      fs.writeFileSync(exportPath, JSON.stringify(this.currentData, null, 2));
    } else if (format === 'csv') {
      // Convert to CSV
      let csv = 'Type,Name,Time Spent (seconds),Count\n';
      
      Object.values(this.currentData.apps).forEach(app => {
        csv += `App,${app.name},${app.timeSpent},${app.openCount}\n`;
      });
      
      Object.values(this.currentData.websites).forEach(site => {
        csv += `Website,${site.url},${site.timeSpent},${site.visitCount}\n`;
      });
      
      fs.writeFileSync(exportPath, csv);
    }
    
    return exportPath;
  }
}

module.exports = ActivityTracker;
