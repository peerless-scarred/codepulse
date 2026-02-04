module.exports = {
  analyzeProject: require('./analyzer').analyzeProject,
  CodeAnalyzer: require('./analyzer').CodeAnalyzer,
  displayDashboard: require('./dashboard').displayDashboard,
  startWatcher: require('./watcher').startWatcher,
  generateReport: require('./reporter').generateReport
};