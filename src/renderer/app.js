const { ipcRenderer } = require('electron');

// Navigation
document.querySelectorAll('.nav-item').forEach(item => {
  item.addEventListener('click', () => {
    const page = item.dataset.page;
    
    // Update active nav item
    document.querySelectorAll('.nav-item').forEach(i => i.classList.remove('active'));
    item.classList.add('active');
    
    // Show corresponding page
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.getElementById(page).classList.add('active');
    
    // Load page data
    if (page === 'dashboard') loadDashboard();
    if (page === 'blocker') loadBlocker();
    if (page === 'recorder') loadRecorder();
    if (page === 'timeline') loadTimeline();
  });
});

// Dashboard
async function loadDashboard() {
  try {
    const stats = await ipcRenderer.invoke('get-activity-stats');
    const activity = await ipcRenderer.invoke('get-today-activity');
    
    // Update stats - show in minutes and seconds
    const minutes = Math.floor(stats.activeTime / 60);
    const seconds = stats.activeTime % 60;
    document.getElementById('activeTime').textContent = `${minutes}m ${seconds}s`;
    document.getElementById('appsCount').textContent = stats.totalApps;
    document.getElementById('websitesCount').textContent = stats.totalWebsites;
    document.getElementById('mouseMovements').textContent = stats.mouseMovements.toLocaleString();
    
    // Top apps
    const topApps = Object.values(activity.apps)
      .sort((a, b) => b.timeSpent - a.timeSpent)
      .slice(0, 10);
    
    const topAppsHtml = topApps.map(app => {
      const minutes = Math.floor(app.timeSpent / 60);
      const seconds = app.timeSpent % 60;
      return `
        <div class="list-item">
          <span>${app.name}</span>
          <span>${minutes}m ${seconds}s</span>
        </div>
      `;
    }).join('');
    document.getElementById('topApps').innerHTML = topAppsHtml || '<p>No data yet</p>';
    
    // Top websites
    const topWebsites = Object.values(activity.websites)
      .sort((a, b) => b.timeSpent - a.timeSpent)
      .slice(0, 10);
    
    const topWebsitesHtml = topWebsites.map(site => {
      const minutes = Math.floor(site.timeSpent / 60);
      const seconds = site.timeSpent % 60;
      return `
        <div class="list-item">
          <span>${site.url}</span>
          <span>${minutes}m ${seconds}s</span>
        </div>
      `;
    }).join('');
    document.getElementById('topWebsites').innerHTML = topWebsitesHtml || '<p>No data yet</p>';
    
  } catch (error) {
    console.error('Error loading dashboard:', error);
  }
}

// Blocker
async function loadBlocker() {
  try {
    const sites = await ipcRenderer.invoke('get-blocked-sites');
    renderBlockedSites(sites);
  } catch (error) {
    console.error('Error loading blocker:', error);
  }
}

function renderBlockedSites(sites) {
  const html = sites.map(site => `
    <div class="blocked-site-item">
      <span>🚫 ${site}</span>
      <button class="btn btn-danger btn-sm" onclick="removeSite('${site}')">Remove</button>
    </div>
  `).join('');
  document.getElementById('blockedSitesList').innerHTML = html;
}

document.getElementById('addSiteBtn').addEventListener('click', async () => {
  const input = document.getElementById('newSiteInput');
  const site = input.value.trim();
  
  if (site) {
    await ipcRenderer.invoke('add-blocked-site', site);
    input.value = '';
    loadBlocker();
  }
});

async function removeSite(site) {
  await ipcRenderer.invoke('remove-blocked-site', site);
  loadBlocker();
}

// Recorder
let recordingInterval;

async function loadRecorder() {
  const status = await ipcRenderer.invoke('get-recording-status');
  updateRecorderUI(status);
  
  // Load recordings list
  const recordings = await ipcRenderer.invoke('get-recordings');
  displayRecordings(recordings);
  
  // Load screenshots
  const screenshots = await ipcRenderer.invoke('get-screenshots');
  displayScreenshots(screenshots);
  
  // Show recordings path
  const { app } = require('electron').remote || require('@electron/remote');
  const path = require('path');
  const recordingsPath = path.join(app.getPath('userData'), 'tracking-data', 'recordings');
  document.getElementById('recordingsPath').textContent = recordingsPath;
}

function displayRecordings(recordings) {
  const container = document.getElementById('recordingsList');
  if (!container) return;
  
  if (recordings.length === 0) {
    container.innerHTML = '<p>No recordings yet</p>';
    return;
  }
  
  const html = recordings.slice().reverse().map(rec => {
    const date = new Date(rec.startTime).toLocaleString();
    const duration = Math.floor(rec.duration / 60);
    return `
      <div class="recording-item">
        <div class="recording-info">
          <strong>${rec.filename}</strong>
          <small>${date} - ${duration}m ${rec.duration % 60}s</small>
        </div>
        <video controls width="100%" style="max-width: 600px; margin-top: 10px;">
          <source src="file://${rec.filepath}" type="video/mp4">
          Your browser does not support video playback.
        </video>
      </div>
    `;
  }).join('');
  
  container.innerHTML = html;
}

function displayScreenshots(screenshots) {
  const container = document.getElementById('screenshotsList');
  if (!container) return;
  
  if (screenshots.length === 0) {
    container.innerHTML = '<p>No screenshots yet</p>';
    return;
  }
  
  // Show last 20 screenshots
  const html = screenshots.slice(-20).reverse().map(shot => {
    const time = new Date(shot.timestamp.replace(/-/g, ':')).toLocaleTimeString();
    return `
      <div class="screenshot-item">
        <small>${time}</small>
        <img src="file://${shot.filepath}" alt="Screenshot" style="max-width: 200px; cursor: pointer;" onclick="openScreenshot('${shot.filepath}')">
      </div>
    `;
  }).join('');
  
  container.innerHTML = html;
}

function openScreenshot(filepath) {
  const { shell } = require('electron');
  shell.openPath(filepath);
}

function updateRecorderUI(status) {
  const indicator = document.getElementById('recordingIndicator');
  const statusText = document.getElementById('recordingStatus');
  const duration = document.getElementById('recordingDuration');
  const startBtn = document.getElementById('startRecordingBtn');
  const stopBtn = document.getElementById('stopRecordingBtn');
  
  if (status.isRecording) {
    indicator.querySelector('.status-dot').classList.add('recording');
    statusText.textContent = 'Recording...';
    startBtn.disabled = true;
    stopBtn.disabled = false;
    
    // Update duration
    if (status.currentRecording) {
      const seconds = status.currentRecording.duration;
      const m = Math.floor(seconds / 60);
      const s = seconds % 60;
      duration.textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    }
  } else {
    indicator.querySelector('.status-dot').classList.remove('recording');
    statusText.textContent = status.todayRecorded ? 'Already Recorded Today' : 'Not Recording';
    duration.textContent = '00:00';
    startBtn.disabled = status.todayRecorded;
    stopBtn.disabled = true;
  }
}

document.getElementById('startRecordingBtn').addEventListener('click', async () => {
  const result = await ipcRenderer.invoke('start-recording');
  if (result.success) {
    recordingInterval = setInterval(async () => {
      const status = await ipcRenderer.invoke('get-recording-status');
      updateRecorderUI(status);
    }, 1000);
  } else {
    alert(result.message);
    loadRecorder(); // Refresh to show updated status
  }
});

document.getElementById('stopRecordingBtn').addEventListener('click', async () => {
  if (recordingInterval) {
    clearInterval(recordingInterval);
  }
  const result = await ipcRenderer.invoke('stop-recording');
  if (result.success) {
    alert(`Recording saved: ${result.recording.filename}`);
    loadRecorder();
  }
});

// Timeline
async function loadTimeline() {
  try {
    const activity = await ipcRenderer.invoke('get-today-activity');
    const timeline = activity.timeline || [];
    
    const html = timeline.slice().reverse().map(item => {
      const time = new Date(item.timestamp).toLocaleTimeString();
      return `
        <div class="timeline-item">
          <strong>${time}</strong> - ${item.app}
          ${item.website ? `<br><small>🌐 ${item.website}</small>` : ''}
          <br><small style="color: #7f8c8d;">${item.window}</small>
        </div>
      `;
    }).join('');
    
    document.getElementById('timelineContainer').innerHTML = html || '<p>No activity recorded yet</p>';
  } catch (error) {
    console.error('Error loading timeline:', error);
  }
}

// Refresh button
document.getElementById('refreshBtn').addEventListener('click', loadDashboard);

// Export button
document.getElementById('exportBtn').addEventListener('click', async () => {
  const format = confirm('Export as CSV? (Cancel for JSON)') ? 'csv' : 'json';
  const path = await ipcRenderer.invoke('export-data', format);
  alert(`Data exported to: ${path}`);
});

// Initial load
loadDashboard();

// Auto-refresh dashboard every 10 seconds
setInterval(() => {
  if (document.getElementById('dashboard').classList.contains('active')) {
    loadDashboard();
  }
}, 10000);
