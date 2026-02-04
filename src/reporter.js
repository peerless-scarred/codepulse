const fs = require('fs').promises;
const path = require('path');

async function generateReport(metrics, outputFile) {
  const output = outputFile || 'codepulse-report.html';
  
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>CodePulse Report - ${metrics.summary.projectName}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background: #0f172a;
      color: #e2e8f0;
      line-height: 1.6;
      padding: 40px;
    }
    .container { max-width: 1200px; margin: 0 auto; }
    h1 {
      font-size: 2.5rem;
      background: linear-gradient(135deg, #06b6d4, #8b5cf6);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      margin-bottom: 8px;
    }
    .subtitle { color: #94a3b8; margin-bottom: 40px; }
    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 24px;
      margin-bottom: 40px;
    }
    .card {
      background: #1e293b;
      border: 1px solid #334155;
      border-radius: 16px;
      padding: 24px;
    }
    .card h3 {
      color: #06b6d4;
      margin-bottom: 16px;
      font-size: 1.1rem;
    }
    .stat {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 8px 0;
      border-bottom: 1px solid #1e293b;
    }
    .stat:last-child { border: none; }
    .stat-label { color: #94a3b8; }
    .stat-value { font-weight: 600; color: #10b981; }
    .bar-chart { margin-top: 16px; }
    .bar {
      display: flex;
      align-items: center;
      margin-bottom: 8px;
    }
    .bar-label {
      width: 140px;
      font-size: 0.85rem;
      color: #cbd5e1;
    }
    .bar-track {
      flex: 1;
      height: 24px;
      background: #0f172a;
      border-radius: 6px;
      overflow: hidden;
      margin: 0 12px;
    }
    .bar-fill {
      height: 100%;
      background: linear-gradient(90deg, #06b6d4, #8b5cf6);
      border-radius: 6px;
      transition: width 0.5s;
    }
    .bar-value {
      font-size: 0.85rem;
      color: #94a3b8;
      min-width: 60px;
      text-align: right;
    }
    .badge {
      display: inline-block;
      padding: 4px 12px;
      border-radius: 20px;
      font-size: 0.8rem;
      font-weight: 500;
    }
    .badge-green { background: rgba(16,185,129,0.15); color: #10b981; }
    .badge-yellow { background: rgba(245,158,11,0.15); color: #f59e0b; }
    .badge-red { background: rgba(239,68,68,0.15); color: #ef4444; }
    table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 12px;
    }
    th { text-align: left; color: #94a3b8; font-size: 0.85rem; padding: 8px 12px; }
    td { padding: 8px 12px; border-top: 1px solid #334155; font-size: 0.9rem; }
    .footer {
      text-align: center;
      color: #64748b;
      margin-top: 40px;
      font-size: 0.85rem;
    }
  </style>
</head>
<body>
  <div class="container">
    <h1>CodePulse Report</h1>
    <p class="subtitle">${metrics.summary.projectName} &bull; Generated ${new Date(metrics.summary.analysisTimestamp).toLocaleString()}</p>

    <div class="grid">
      <div class="card">
        <h3>Overview</h3>
        <div class="stat"><span class="stat-label">Total Files</span><span class="stat-value">${metrics.summary.totalFiles}</span></div>
        <div class="stat"><span class="stat-label">Total Lines</span><span class="stat-value">${metrics.summary.totalLines.toLocaleString()}</span></div>
        <div class="stat"><span class="stat-label">Languages</span><span class="stat-value">${metrics.summary.languages}</span></div>
        <div class="stat"><span class="stat-label">Avg Lines/File</span><span class="stat-value">${metrics.complexity.avgLinesPerFile.toFixed(0)}</span></div>
      </div>

      <div class="card">
        <h3>Project Health</h3>
        <div class="stat"><span class="stat-label">Git Repository</span><span class="badge ${metrics.summary.isGitRepo ? 'badge-green' : 'badge-red'}">${metrics.summary.isGitRepo ? 'Yes' : 'No'}</span></div>
        <div class="stat"><span class="stat-label">Tests</span><span class="badge ${metrics.summary.hasTests ? 'badge-green' : 'badge-yellow'}">${metrics.summary.hasTests ? 'Present' : 'Missing'}</span></div>
        <div class="stat"><span class="stat-label">Docker</span><span class="badge ${metrics.summary.hasDocker ? 'badge-green' : 'badge-yellow'}">${metrics.summary.hasDocker ? 'Present' : 'Missing'}</span></div>
      </div>

      ${metrics.gitStats.isGitRepo ? `
      <div class="card">
        <h3>Git Statistics</h3>
        <div class="stat"><span class="stat-label">Branch</span><span class="stat-value">${metrics.gitStats.branch}</span></div>
        <div class="stat"><span class="stat-label">Modified</span><span class="stat-value">${metrics.gitStats.modifiedFiles}</span></div>
        <div class="stat"><span class="stat-label">Untracked</span><span class="stat-value">${metrics.gitStats.untrackedFiles}</span></div>
        <div class="stat"><span class="stat-label">Total Commits</span><span class="stat-value">${metrics.gitStats.totalCommits}</span></div>
      </div>` : ''}
    </div>

    <div class="card" style="margin-bottom: 24px;">
      <h3>Language Distribution</h3>
      <div class="bar-chart">
        ${Object.entries(metrics.languages).sort((a, b) => b[1].lines - a[1].lines).map(([lang, data]) => {
          const maxLines = Math.max(...Object.values(metrics.languages).map(d => d.lines));
          const pct = ((data.lines / maxLines) * 100).toFixed(0);
          return `<div class="bar">
            <span class="bar-label">${lang}</span>
            <div class="bar-track"><div class="bar-fill" style="width: ${pct}%"></div></div>
            <span class="bar-value">${data.lines.toLocaleString()} lines</span>
          </div>`;
        }).join('')}
      </div>
    </div>

    <div class="card">
      <h3>Top Files by Size</h3>
      <table>
        <tr><th>File</th><th>Language</th><th>Lines</th><th>Size</th></tr>
        ${metrics.files.sort((a, b) => b.lines - a.lines).slice(0, 15).map(file => `
          <tr>
            <td>${file.path}</td>
            <td>${file.language}</td>
            <td>${file.lines.toLocaleString()}</td>
            <td>${(file.size / 1024).toFixed(1)} KB</td>
          </tr>
        `).join('')}
      </table>
    </div>

    <p class="footer">Generated by CodePulse v1.0.0 &bull; blitztools.dev</p>
  </div>
</body>
</html>`;

  const outputPath = path.resolve(output);
  await fs.writeFile(outputPath, html, 'utf8');
  return outputPath;
}

module.exports = { generateReport };