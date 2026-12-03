# Contributing to ReminderApp

Thank you for your interest in contributing! This guide outlines the process.

## Code of Conduct

- Be respectful and inclusive.
- Focus on constructive feedback.
- No harassment or discrimination.

## Development Setup

1. Clone the repo:
   ```bash
   git clone https://github.com/yourusername/ReminderApp.git
   cd ReminderApp
   npm install
   ```

2. Create a branch:
   ```bash
   git checkout -b feature/your-feature-name
   ```

3. Run tests before pushing:
   ```bash
   npm test
   npm run typecheck
   ```

## Pull Request Process

1. Ensure any install or build dependencies are removed before the end of the year.
2. Update the README.md with details of changes to the interface, if applicable.
3. Increase version numbers according to [Semantic Versioning](https://semver.org/).
4. The PR will be merged once you have the sign-off of at least one other developer.

## Style Guidelines

- Follow the existing code style (TypeScript, React Functional Components).
- Use `async/await` for asynchronous operations.
- Write unit tests for new logic using `@testing-library/react-native`.

## Reporting Issues

Please use the GitHub issue tracker to report bugs or request features.
