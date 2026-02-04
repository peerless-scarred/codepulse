const chokidar = require('chokidar');
const chalk = require('chalk');
const ora = require('ora');
const { analyzeProject } = require('./analyzer');
const { displayDashboard } = require('./dashboard');

class CodeWatcher {
  constructor(projectPath) {
    this.projectPath = projectPath;
    this.watcher = null;
    this.spinner = ora('Watching for file changes...').start();
    this.lastMetrics = null;
    this.changeCount = 0;
  }

  async start() {
    // Initial analysis
    this.spinner.text = 'Performing initial analysis...';
    this.lastMetrics = await analyzeProject(this.projectPath, 2);
    this.spinner.stop();
    
    displayDashboard(this.lastMetrics);
    
    // Set up file watcher
    this.watcher = chokidar.watch(this.projectPath, {
      ignored: [
        '**/node_modules/**',
        '**/.git/**',
        '**/dist/**',
        '**/build/**',
        '**/*.log',
        '**/coverage/**'
      ],
      ignoreInitial: true,
      persistent: true
    });

    this.watcher
      .on('add', path => this.handleChange('added', path))
      .on('change', path => this.handleChange('modified', path))
      .on('unlink', path => this.handleChange('removed', path))
      .on('error', error => this.handleError(error));

    console.log(chalk.gray('\nWatching for changes. Press Ctrl+C to stop.'));
  }

  async handleChange(type, filePath) {
    this.changeCount++;
    
    const relativePath = filePath.replace(this.projectPath + '/', '');
    const timestamp = new Date().toLocaleTimeString();
    
    console.log(
      chalk.gray(`[${timestamp}] `) +
      (type === 'added' ? chalk.green('+') : 
       type === 'modified' ? chalk.yellow('~') : 
       chalk.red('-')) +
      ' ' + chalk.blue(relativePath)
    );

    // Throttle updates - only update dashboard every 3 changes or after 2 seconds
    if (this.changeCount >= 3) {
      await this.updateDashboard();
    } else {
      // Schedule update if no more changes come in
      if (this.updateTimeout) {
        clearTimeout(this.updateTimeout);
      }
      this.updateTimeout = setTimeout(() => this.updateDashboard(), 2000);
    }
  }

  async updateDashboard() {
    this.changeCount = 0;
    
    const updateSpinner = ora('Updating metrics...').start();
    try {
      this.lastMetrics = await analyzeProject(this.projectPath, 2);
      updateSpinner.stop();
      
      // Clear console and show updated dashboard
      console.clear();
      displayDashboard(this.lastMetrics);
      console.log(chalk.gray('\nWatching for changes. Press Ctrl+C to stop.'));
    } catch (error) {
      updateSpinner.fail('Failed to update metrics');
      console.error(chalk.red('Error:'), error.message);
    }
  }

  handleError(error) {
    console.error(chalk.red('Watcher error:'), error.message);
  }

  stop() {
    if (this.watcher) {
      this.watcher.close();
    }
    if (this.updateTimeout) {
      clearTimeout(this.updateTimeout);
    }
    console.log(chalk.gray('\nStopped watching.'));
  }
}

async function startWatcher(projectPath) {
  const watcher = new CodeWatcher(projectPath);
  
  // Handle graceful shutdown
  process.on('SIGINT', () => {
    watcher.stop();
    process.exit(0);
  });

  try {
    await watcher.start();
  } catch (error) {
    console.error(chalk.red('Failed to start watcher:'), error.message);
    process.exit(1);
  }
}

module.exports = { startWatcher, CodeWatcher };