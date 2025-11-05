#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

/**
 * Lints skill files for required sections and formatting
 */

const SKILLS_DIR = path.join(__dirname, '..', 'skills');
const REQUIRED_SECTIONS = [
  'Category',
  'Description',
  'Prerequisites',
  'Usage',
  'Expected Output',
  'Tips and Best Practices'
];

const VALID_CATEGORIES = ['scientific', 'technical', 'business', 'creative'];

class SkillLinter {
  constructor() {
    this.errors = [];
    this.warnings = [];
  }

  /**
   * Check if file has required sections
   */
  checkRequiredSections(content, filename) {
    REQUIRED_SECTIONS.forEach(section => {
      const sectionRegex = new RegExp(`^##?\\s+${section}`, 'im');
      if (!sectionRegex.test(content)) {
        this.errors.push(`${filename}: Missing required section "${section}"`);
      }
    });
  }

  /**
   * Check if category is valid
   */
  checkCategory(content, filename) {
    const categoryMatch = content.match(/##\s+Category\s*\n.*?<!--.*?-->\s*\n\s*(.+)/s);
    if (categoryMatch) {
      const category = categoryMatch[1].trim().toLowerCase();
      if (!VALID_CATEGORIES.includes(category)) {
        this.errors.push(
          `${filename}: Invalid category "${category}". Must be one of: ${VALID_CATEGORIES.join(', ')}`
        );
      }
    }
  }

  /**
   * Check for proper markdown formatting
   */
  checkMarkdownFormatting(content, filename) {
    const lines = content.split('\n');
    
    // Check for title (should be h1)
    if (!lines[0].match(/^#\s+.+/)) {
      this.errors.push(`${filename}: First line should be a level 1 heading (# Title)`);
    }

    // Check for empty descriptions
    const descMatch = content.match(/##\s+Description\s*\n(.+?)(?=\n##|\n$)/s);
    if (descMatch && descMatch[1].trim().length < 10) {
      this.warnings.push(`${filename}: Description is too short (should be at least 10 characters)`);
    }

    // Check for code blocks without language tags
    const codeBlockMatches = content.match(/```\n/g);
    if (codeBlockMatches) {
      this.warnings.push(
        `${filename}: Found ${codeBlockMatches.length} code block(s) without language tags. Consider adding language for syntax highlighting.`
      );
    }
  }

  /**
   * Check for examples
   */
  checkExamples(content, filename) {
    const hasBasicExample = /###\s+Basic Example/i.test(content);
    if (!hasBasicExample) {
      this.warnings.push(`${filename}: No "Basic Example" section found. Consider adding one.`);
    }

    const hasCodeBlock = /```[\s\S]*?```/.test(content);
    if (!hasCodeBlock) {
      this.warnings.push(`${filename}: No code blocks found. Consider adding usage examples.`);
    }
  }

  /**
   * Lint a single file
   */
  lintFile(filepath) {
    const filename = path.basename(filepath);
    const content = fs.readFileSync(filepath, 'utf-8');

    // Skip empty files
    if (content.trim().length === 0) {
      this.errors.push(`${filename}: File is empty`);
      return;
    }

    this.checkRequiredSections(content, filename);
    this.checkCategory(content, filename);
    this.checkMarkdownFormatting(content, filename);
    this.checkExamples(content, filename);
  }

  /**
   * Lint all skill files
   */
  lintAll() {
    if (!fs.existsSync(SKILLS_DIR)) {
      console.log('⚠️  Skills directory does not exist yet.');
      return { errors: 0, warnings: 0 };
    }

    const files = fs.readdirSync(SKILLS_DIR)
      .filter(file => file.endsWith('.md'))
      .map(file => path.join(SKILLS_DIR, file));

    if (files.length === 0) {
      console.log('ℹ️  No skill files found to lint.');
      return { errors: 0, warnings: 0 };
    }

    console.log(`Linting ${files.length} skill file(s)...\n`);

    files.forEach(file => this.lintFile(file));

    return this.report();
  }

  /**
   * Print report
   */
  report() {
    if (this.errors.length > 0) {
      console.log('❌ ERRORS:');
      this.errors.forEach(error => console.log(`   ${error}`));
      console.log('');
    }

    if (this.warnings.length > 0) {
      console.log('⚠️  WARNINGS:');
      this.warnings.forEach(warning => console.log(`   ${warning}`));
      console.log('');
    }

    if (this.errors.length === 0 && this.warnings.length === 0) {
      console.log('✓ All skill files passed linting!');
    } else {
      console.log(`Summary: ${this.errors.length} error(s), ${this.warnings.length} warning(s)`);
    }

    return {
      errors: this.errors.length,
      warnings: this.warnings.length
    };
  }
}

// Run linter if executed directly
if (require.main === module) {
  const linter = new SkillLinter();
  const result = linter.lintAll();
  
  // Exit with error code if there are errors
  if (result.errors > 0) {
    process.exit(1);
  }
}

module.exports = SkillLinter;
