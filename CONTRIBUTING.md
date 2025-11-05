# Contributing to Favorite Claude Skills

Thank you for your interest in contributing to this project! This document provides guidelines and instructions for contributing.

## How to Contribute

### Adding a New Skill

1. **Use the Template**: Copy `/templates/skill-template.md` to create your new skill
2. **Name Your File**: Use descriptive, lowercase names with hyphens (e.g., `data-analysis.md`)
3. **Save Location**: Place your skill file in the `/skills` directory
4. **Fill Required Sections**: Complete all sections in the template
5. **Choose a Category**: Select from: scientific, technical, business, or creative

### File Organization

```
/skills/          - Individual skill markdown files
/examples/        - Example implementations and use cases
/docs/            - Additional documentation
/templates/       - Templates for creating new content
/scripts/         - Utility scripts for validation and maintenance
/config/          - Configuration files
```

## Skill Quality Guidelines

### Content Requirements

- **Clear Description**: Explain what the skill does in simple terms
- **Practical Examples**: Provide at least one working example
- **Prerequisites**: List any required knowledge or tools
- **Best Practices**: Include tips for effective use
- **Common Pitfalls**: Warn about common mistakes

### Formatting Standards

- Use proper Markdown syntax
- Include code blocks with appropriate language tags
- Use tables for structured data
- Add relevant tags for discoverability

## Validation Process

Before submitting your contribution:

1. **Lint Your Skill**: Run the skill linter
   ```bash
   node scripts/skill-linter.js
   ```

2. **Validate Markdown**: Run the markdown validator
   ```bash
   node scripts/markdown-validator.js
   ```

3. **Test Examples**: Ensure all code examples work as described

4. **Update TOC**: The Table of Contents will be auto-generated via GitHub Actions

## Submission Process

1. **Fork the Repository**: Create your own fork
2. **Create a Branch**: Use a descriptive branch name
3. **Make Your Changes**: Add or update skills following the guidelines
4. **Test Your Changes**: Run validation scripts
5. **Submit a Pull Request**: Provide a clear description of your changes
6. **Address Feedback**: Respond to any review comments

## Pull Request Guidelines

### PR Title Format
- `Add: [skill-name]` - For new skills
- `Update: [skill-name]` - For improvements
- `Fix: [skill-name]` - For corrections
- `Docs: [description]` - For documentation changes

### PR Description Should Include
- Brief summary of changes
- Category of the skill (if adding new)
- Any breaking changes or dependencies
- Screenshots or examples (if applicable)

## Code of Conduct

### Our Standards

- Be respectful and inclusive
- Provide constructive feedback
- Focus on the content, not the person
- Accept constructive criticism gracefully

### Unacceptable Behavior

- Harassment or discriminatory language
- Trolling or insulting comments
- Publishing others' private information
- Any conduct that would be inappropriate in a professional setting

## Questions?

If you have questions about contributing:
- Open an issue with the `question` label
- Check existing issues for similar questions
- Review the documentation in `/docs`

## Recognition

Contributors will be recognized in:
- The project's README.md
- Git commit history
- Release notes (for significant contributions)

Thank you for helping make Claude skills more accessible and useful for everyone!
