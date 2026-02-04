const fs = require('fs').promises;
const path = require('path');
const glob = require('glob');
const simpleGit = require('simple-git');
const chalk = require('chalk');

class CodeAnalyzer {
  constructor(projectPath) {
    this.projectPath = projectPath;
    this.metrics = {
      summary: {},
      files: [],
      languages: {},
      complexity: {},
      dependencies: {},
      gitStats: {}
    };
  }

  async analyze(depth = 3) {
    console.log(chalk.blue(`Analyzing ${this.projectPath}...`));
    
    await this.scanFiles();
    await this.analyzeLanguages();
    await this.calculateComplexity();
    await this.extractDependencies();
    
    if (depth >= 2) {
      await this.analyzeGitHistory();
    }
    
    if (depth >= 3) {
      await this.analyzeCodePatterns();
    }
    
    if (depth >= 4) {
      await this.analyzePerformancePatterns();
    }
    
    this.generateSummary();
    return this.metrics;
  }

  async scanFiles() {
    const patterns = [
      '**/*.js',
      '**/*.ts',
      '**/*.jsx',
      '**/*.tsx',
      '**/*.py',
      '**/*.java',
      '**/*.go',
      '**/*.rs',
      '**/*.cpp',
      '**/*.c',
      '**/*.php',
      '**/*.rb'
    ];

    const ignore = [
      '**/node_modules/**',
      '**/dist/**',
      '**/build/**',
      '**/.git/**',
      '**/*.min.js',
      '**/vendor/**'
    ];

    for (const pattern of patterns) {
      const files = glob.sync(pattern, {
        cwd: this.projectPath,
        ignore,
        nodir: true
      });

      for (const file of files) {
        const filePath = path.join(this.projectPath, file);
        try {
          const stats = await fs.stat(filePath);
          const content = await fs.readFile(filePath, 'utf8');
          
          this.metrics.files.push({
            path: file,
            size: stats.size,
            lines: content.split('\n').length,
            language: this.getLanguage(file),
            modified: stats.mtime
          });
        } catch (error) {
          // Skip files we can't read
        }
      }
    }
  }

  getLanguage(filename) {
    const ext = path.extname(filename).toLowerCase();
    const languageMap = {
      '.js': 'JavaScript',
      '.ts': 'TypeScript',
      '.jsx': 'JavaScript (React)',
      '.tsx': 'TypeScript (React)',
      '.py': 'Python',
      '.java': 'Java',
      '.go': 'Go',
      '.rs': 'Rust',
      '.cpp': 'C++',
      '.c': 'C',
      '.php': 'PHP',
      '.rb': 'Ruby'
    };
    
    return languageMap[ext] || 'Unknown';
  }

  async analyzeLanguages() {
    const languages = {};
    
    for (const file of this.metrics.files) {
      const lang = file.language;
      languages[lang] = languages[lang] || { count: 0, lines: 0, size: 0 };
      languages[lang].count++;
      languages[lang].lines += file.lines;
      languages[lang].size += file.size;
    }
    
    this.metrics.languages = languages;
  }

  async calculateComplexity() {
    // Simplified complexity calculation
    const complexity = {
      totalFiles: this.metrics.files.length,
      totalLines: this.metrics.files.reduce((sum, file) => sum + file.lines, 0),
      avgLinesPerFile: 0,
      largestFile: null,
      smallestFile: null
    };
    
    if (this.metrics.files.length > 0) {
      complexity.avgLinesPerFile = complexity.totalLines / this.metrics.files.length;
      complexity.largestFile = this.metrics.files.reduce((max, file) => 
        file.lines > max.lines ? file : max
      );
      complexity.smallestFile = this.metrics.files.reduce((min, file) => 
        file.lines < min.lines ? file : min
      );
    }
    
    this.metrics.complexity = complexity;
  }

  async extractDependencies() {
    const dependencies = {
      node: {},
      python: {},
      ruby: {},
      php: {}
    };
    
    try {
      // Check for package.json
      const packageJsonPath = path.join(this.projectPath, 'package.json');
      if (await fs.access(packageJsonPath).then(() => true).catch(() => false)) {
        const packageJson = JSON.parse(await fs.readFile(packageJsonPath, 'utf8'));
        dependencies.node = {
          dependencies: Object.keys(packageJson.dependencies || {}).length,
          devDependencies: Object.keys(packageJson.devDependencies || {}).length,
          total: Object.keys(packageJson.dependencies || {}).length + 
                 Object.keys(packageJson.devDependencies || {}).length
        };
      }
      
      // Check for requirements.txt
      const requirementsPath = path.join(this.projectPath, 'requirements.txt');
      if (await fs.access(requirementsPath).then(() => true).catch(() => false)) {
        const requirements = await fs.readFile(requirementsPath, 'utf8');
        const lines = requirements.split('\n').filter(line => 
          line.trim() && !line.trim().startsWith('#')
        );
        dependencies.python = { count: lines.length };
      }
      
      // Check for Gemfile
      const gemfilePath = path.join(this.projectPath, 'Gemfile');
      if (await fs.access(gemfilePath).then(() => true).catch(() => false)) {
        const gemfile = await fs.readFile(gemfilePath, 'utf8');
        const gemCount = (gemfile.match(/gem\s+['"]/g) || []).length;
        dependencies.ruby = { count: gemCount };
      }
      
      // Check for composer.json
      const composerPath = path.join(this.projectPath, 'composer.json');
      if (await fs.access(composerPath).then(() => true).catch(() => false)) {
        const composer = JSON.parse(await fs.readFile(composerPath, 'utf8'));
        dependencies.php = {
          require: Object.keys(composer.require || {}).length,
          'require-dev': Object.keys(composer['require-dev'] || {}).length,
          total: Object.keys(composer.require || {}).length + 
                 Object.keys(composer['require-dev'] || {}).length
        };
      }
    } catch (error) {
      // Skip dependency analysis if files can't be read
    }
    
    this.metrics.dependencies = dependencies;
  }

  async analyzeGitHistory() {
    try {
      const git = simpleGit(this.projectPath);
      
      // Check if it's a git repo
      const isRepo = await git.checkIsRepo();
      if (!isRepo) {
        this.metrics.gitStats = { isGitRepo: false };
        return;
      }
      
      const status = await git.status();
      const log = await git.log({ maxCount: 50 });
      const contributors = await git.log({ '--format': '%aN' });
      
      const uniqueContributors = [...new Set(
        contributors.all.map(commit => commit.hash ? commit.hash.split(' ')[1] : '')
      )].filter(Boolean);
      
      this.metrics.gitStats = {
        isGitRepo: true,
        branch: status.current,
        modifiedFiles: status.modified.length,
        untrackedFiles: status.not_added.length,
        totalCommits: log.total,
        recentCommits: log.all.length,
        contributors: uniqueContributors.length,
        lastCommit: log.latest ? log.latest.date : null
      };
    } catch (error) {
      this.metrics.gitStats = { isGitRepo: false, error: error.message };
    }
  }

  async analyzeCodePatterns() {
    // Basic code pattern analysis
    const patterns = {
      hasTests: false,
      hasConfigFiles: false,
      hasDocumentation: false,
      hasDocker: false,
      hasCI: false
    };
    
    const checkFiles = [
      { pattern: '**/*test*', key: 'hasTests' },
      { pattern: '**/*.config.*', key: 'hasConfigFiles' },
      { pattern: '**/README*', key: 'hasDocumentation' },
      { pattern: '**/Dockerfile*', key: 'hasDocker' },
      { pattern: '**/.github/**', key: 'hasCI' }
    ];
    
    for (const { pattern, key } of checkFiles) {
      const files = glob.sync(pattern, {
        cwd: this.projectPath,
        ignore: ['**/node_modules/**', '**/.git/**'],
        nodir: true
      });
      
      patterns[key] = files.length > 0;
    }
    
    this.metrics.patterns = patterns;
  }

  async analyzePerformancePatterns() {
    // Placeholder for performance analysis
    this.metrics.performance = {
      note: 'Advanced performance analysis requires deeper static analysis'
    };
  }

  generateSummary() {
    const summary = {
      projectName: path.basename(this.projectPath),
      analysisTimestamp: new Date().toISOString(),
      totalFiles: this.metrics.files.length,
      totalLines: this.metrics.complexity.totalLines,
      languages: Object.keys(this.metrics.languages).length,
      isGitRepo: this.metrics.gitStats.isGitRepo || false,
      hasTests: this.metrics.patterns?.hasTests || false,
      hasDocker: this.metrics.patterns?.hasDocker || false
    };
    
    this.metrics.summary = summary;
  }
}

async function analyzeProject(projectPath, depth = 3) {
  const analyzer = new CodeAnalyzer(projectPath);
  return await analyzer.analyze(depth);
}

module.exports = { analyzeProject, CodeAnalyzer };