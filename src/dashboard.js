const chalk = require('chalk');
const Table = require('cli-table3');
const boxen = require('boxen');
const ora = require('ora');

function displayDashboard(metrics) {
  console.clear();
  
  // Header
  console.log(
    boxen(
      chalk.cyan.bold('CodePulse Dashboard') + 
      '\n' + chalk.gray(`Project: ${metrics.summary.projectName}`) +
      '\n' + chalk.gray(`Analysis: ${new Date(metrics.summary.analysisTimestamp).toLocaleString()}`),
      {
        padding: 1,
        margin: 1,
        borderStyle: 'round',
        borderColor: 'cyan'
      }
    )
  );
  
  // Summary Table
  const summaryTable = new Table({
    head: [chalk.cyan('Metric'), chalk.cyan('Value')],
    colWidths: [30, 50]
  });
  
  summaryTable.push(
    ['Total Files', chalk.green(metrics.summary.totalFiles.toString())],
    ['Total Lines', chalk.green(metrics.summary.totalLines.toString())],
    ['Languages', chalk.yellow(metrics.summary.languages.toString())],
    ['Git Repository', metrics.summary.isGitRepo ? chalk.green('Yes') : chalk.red('No')],
    ['Has Tests', metrics.summary.hasTests ? chalk.green('Yes') : chalk.yellow('No')],
    ['Has Docker', metrics.summary.hasDocker ? chalk.green('Yes') : chalk.yellow('No')]
  );
  
  console.log(summaryTable.toString());
  
  // Languages Breakdown
  if (Object.keys(metrics.languages).length > 0) {
    console.log('\n' + chalk.cyan.bold('Languages Breakdown:'));
    
    const langTable = new Table({
      head: [chalk.cyan('Language'), chalk.cyan('Files'), chalk.cyan('Lines'), chalk.cyan('Size')],
      colWidths: [20, 10, 15, 15]
    });
    
    Object.entries(metrics.languages).forEach(([lang, data]) => {
      const sizeMB = (data.size / 1024 / 1024).toFixed(2);
      langTable.push([
        chalk.blue(lang),
        data.count.toString(),
        data.lines.toLocaleString(),
        `${sizeMB} MB`
      ]);
    });
    
    console.log(langTable.toString());
  }
  
  // Complexity Metrics
  console.log('\n' + chalk.cyan.bold('Complexity Metrics:'));
  
  const complexityTable = new Table({
    head: [chalk.cyan('Metric'), chalk.cyan('Value')],
    colWidths: [30, 50]
  });
  
  complexityTable.push(
    ['Average Lines/File', chalk.yellow(metrics.complexity.avgLinesPerFile.toFixed(1))],
    ['Largest File', `${chalk.blue(metrics.complexity.largestFile?.path || 'N/A')} (${chalk.red(metrics.complexity.largestFile?.lines || 0)} lines)`],
    ['Smallest File', `${chalk.blue(metrics.complexity.smallestFile?.path || 'N/A')} (${chalk.green(metrics.complexity.smallestFile?.lines || 0)} lines)`]
  );
  
  console.log(complexityTable.toString());
  
  // Dependencies
  if (Object.keys(metrics.dependencies).some(lang => Object.keys(metrics.dependencies[lang]).length > 0)) {
    console.log('\n' + chalk.cyan.bold('Dependencies:'));
    
    const depTable = new Table({
      head: [chalk.cyan('Ecosystem'), chalk.cyan('Dependencies'), chalk.cyan('Dev Dependencies'), chalk.cyan('Total')],
      colWidths: [15, 15, 15, 10]
    });
    
    if (metrics.dependencies.node.total > 0) {
      depTable.push([
        chalk.blue('Node.js'),
        metrics.dependencies.node.dependencies.toString(),
        metrics.dependencies.node.devDependencies.toString(),
        chalk.green(metrics.dependencies.node.total.toString())
      ]);
    }
    
    if (metrics.dependencies.python.count > 0) {
      depTable.push([
        chalk.green('Python'),
        metrics.dependencies.python.count.toString(),
        'N/A',
        chalk.green(metrics.dependencies.python.count.toString())
      ]);
    }
    
    if (metrics.dependencies.ruby.count > 0) {
      depTable.push([
        chalk.red('Ruby'),
        metrics.dependencies.ruby.count.toString(),
        'N/A',
        chalk.green(metrics.dependencies.ruby.count.toString())
      ]);
    }
    
    if (metrics.dependencies.php.total > 0) {
      depTable.push([
        chalk.magenta('PHP'),
        metrics.dependencies.php.require.toString(),
        metrics.dependencies.php['require-dev'].toString(),
        chalk.green(metrics.dependencies.php.total.toString())
      ]);
    }
    
    if (depTable.length > 0) {
      console.log(depTable.toString());
    }
  }
  
  // Git Stats
  if (metrics.gitStats.isGitRepo) {
    console.log('\n' + chalk.cyan.bold('Git Statistics:'));
    
    const gitTable = new Table({
      head: [chalk.cyan('Metric'), chalk.cyan('Value')],
      colWidths: [25, 55]
    });
    
    gitTable.push(
      ['Branch', chalk.blue(metrics.gitStats.branch)],
      ['Modified Files', chalk.yellow(metrics.gitStats.modifiedFiles.toString())],
      ['Untracked Files', chalk.yellow(metrics.gitStats.untrackedFiles.toString())],
      ['Total Commits', chalk.green(metrics.gitStats.totalCommits.toLocaleString())],
      ['Contributors', chalk.cyan(metrics.gitStats.contributors.toString())],
      ['Last Commit', new Date(metrics.gitStats.lastCommit).toLocaleString()]
    );
    
    console.log(gitTable.toString());
  }
  
  // Recommendations
  console.log('\n' + chalk.cyan.bold('Recommendations:'));
  
  const recommendations = [];
  
  if (!metrics.summary.hasTests) {
    recommendations.push(chalk.yellow('• Consider adding test files for better code quality'));
  }
  
  if (!metrics.summary.hasDocker) {
    recommendations.push(chalk.yellow('• Docker configuration would improve deployment consistency'));
  }
  
  if (metrics.gitStats.isGitRepo && metrics.gitStats.modifiedFiles > 10) {
    recommendations.push(chalk.red(`• You have ${metrics.gitStats.modifiedFiles} modified files - consider committing changes`));
  }
  
  if (metrics.complexity.avgLinesPerFile > 200) {
    recommendations.push(chalk.red('• High average file size - consider splitting large files'));
  }
  
  if (recommendations.length === 0) {
    recommendations.push(chalk.green('• Project structure looks good!'));
  }
  
  recommendations.forEach(rec => console.log(rec));
  
  // Footer
  console.log(
    '\n' + boxen(
      chalk.gray('Run ') + chalk.cyan('codepulse watch') + chalk.gray(' for real-time monitoring') +
      '\n' + chalk.gray('Run ') + chalk.cyan('codepulse report') + chalk.gray(' for detailed HTML report'),
      {
        padding: 1,
        margin: 1,
        borderStyle: 'single',
        borderColor: 'gray'
      }
    )
  );
}

module.exports = { displayDashboard };