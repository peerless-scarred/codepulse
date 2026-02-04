# CodePulse ⚡

Real-time code metrics and analysis CLI tool. Understand your codebase at a glance.

## What It Does

CodePulse scans your project and gives you instant insights:

- **Language breakdown** — what's in your codebase and how much
- **Complexity metrics** — file sizes, line counts, averages
- **Dependency analysis** — Node.js, Python, Ruby, PHP
- **Git statistics** — commits, contributors, branch status
- **Project health** — tests, Docker, CI/CD, documentation
- **Real-time monitoring** — watch mode with live updates
- **HTML reports** — beautiful, shareable analysis reports

## Install

```bash
npm install -g codepulse
```

## Usage

### Quick Analysis

```bash
# Analyze current directory
codepulse analyze

# Analyze specific path
codepulse analyze --path /path/to/project

# Deep analysis (level 1-5)
codepulse analyze --depth 5

# JSON output
codepulse analyze --format json
```

### Watch Mode

```bash
# Real-time monitoring
codepulse watch

# Watch specific directory
codepulse watch --path /path/to/project
```

### Generate Report

```bash
# HTML report
codepulse report

# Custom output path
codepulse report --output my-report.html
```

### Compare Projects

```bash
codepulse compare ./project-a ./project-b
```

## Example Output

```
╭─────────────────────────────────────────╮
│                                         │
│   CodePulse Dashboard                   │
│   Project: my-awesome-app               │
│   Analysis: 2/3/2026, 9:30:00 PM        │
│                                         │
╰─────────────────────────────────────────╯

┌──────────────────────────────┬──────────────────────────────┐
│ Metric                       │ Value                        │
├──────────────────────────────┼──────────────────────────────┤
│ Total Files                  │ 47                           │
│ Total Lines                  │ 8,234                        │
│ Languages                    │ 3                            │
│ Git Repository               │ Yes                          │
│ Has Tests                    │ Yes                          │
│ Has Docker                   │ No                           │
└──────────────────────────────┴──────────────────────────────┘
```

## Supported Languages

JavaScript, TypeScript, Python, Java, Go, Rust, C, C++, PHP, Ruby

## Supported Package Managers

- **Node.js** — package.json
- **Python** — requirements.txt
- **Ruby** — Gemfile
- **PHP** — composer.json

## Development

```bash
git clone https://github.com/peerless-scarred/codepulse.git
cd codepulse
npm install
npm start
```

## License

MIT

---

**CodePulse** is part of the BlitzTools family — "Fast tools. Zero bullshit."