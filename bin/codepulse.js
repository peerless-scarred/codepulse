#!/usr/bin/env node

'use strict';

const { program } = require('commander');
const { analyzeProject } = require('../src/analyzer');
const { displayDashboard } = require('../src/dashboard');
const { startWatcher } = require('../src/watcher');
const { generateReport } = require('../src/reporter');
const figlet = require('figlet');
const chalk = require('chalk');

// ASCII art banner
console.log(
  chalk.cyan(
    figlet.textSync('CodePulse', {
      font: 'Small',
      horizontalLayout: 'default',
      verticalLayout: 'default'
    })
  )
);

console.log(chalk.gray('Real-time code metrics and analysis\n'));

program
  .name('codepulse')
  .description('Real-time code metrics and analysis CLI')
  .version('1.0.0');

program
  .command('analyze')
  .description('Analyze current project')
  .option('-p, --path <path>', 'Project path (default: current directory)')
  .option('-d, --depth <number>', 'Analysis depth (1-5)', '3')
  .option('-f, --format <format>', 'Output format (table, json, csv)', 'table')
  .action(async (options) => {
    try {
      const metrics = await analyzeProject(options.path || process.cwd(), parseInt(options.depth));
      
      if (options.format === 'json') {
        console.log(JSON.stringify(metrics, null, 2));
      } else if (options.format === 'csv') {
        // Simple CSV output
        console.log('Metric,Value');
        Object.entries(metrics.summary).forEach(([key, value]) => {
          console.log(`${key},${value}`);
        });
      } else {
        displayDashboard(metrics);
      }
    } catch (error) {
      console.error(chalk.red('Error:'), error.message);
      process.exit(1);
    }
  });

program
  .command('watch')
  .description('Watch project for changes and display real-time metrics')
  .option('-p, --path <path>', 'Project path (default: current directory)')
  .action(async (options) => {
    console.log(chalk.blue('Starting CodePulse watcher...'));
    console.log(chalk.gray('Press Ctrl+C to stop\n'));
    
    await startWatcher(options.path || process.cwd());
  });

program
  .command('report')
  .description('Generate detailed analysis report')
  .option('-p, --path <path>', 'Project path (default: current directory)')
  .option('-o, --output <file>', 'Output file (default: codepulse-report.html)')
  .action(async (options) => {
    try {
      const metrics = await analyzeProject(options.path || process.cwd(), 5);
      const outputPath = await generateReport(metrics, options.output);
      console.log(chalk.green(`Report generated: ${outputPath}`));
    } catch (error) {
      console.error(chalk.red('Error:'), error.message);
      process.exit(1);
    }
  });

program
  .command('compare')
  .description('Compare two projects or versions')
  .argument('<path1>', 'First project path')
  .argument('<path2>', 'Second project path')
  .action(async (path1, path2) => {
    console.log(chalk.blue('Comparing projects...'));
    // Implementation would go here
    console.log(chalk.yellow('Comparison feature coming soon!'));
  });

program.parse();