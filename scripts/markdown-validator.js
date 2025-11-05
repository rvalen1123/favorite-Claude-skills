#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

/**
 * Validates markdown files for common issues
 */

class MarkdownValidator {
  constructor() {
    this.errors = [];
    this.warnings = [];
  }

  /**
   * Check for broken internal links
   */
  checkInternalLinks(content, filepath, filename) {
    const linkPattern = /\[([^\]]+)\]\(([^)]+)\)/g;
    let match;

    while ((match = linkPattern.exec(content)) !== null) {
      const linkText = match[1];
      const linkUrl = match[2];

      // Skip external links
      if (linkUrl.startsWith('http://') || linkUrl.startsWith('https://')) {
        continue;
      }

      // Skip anchor links
      if (linkUrl.startsWith('#')) {
        continue;
      }

      // Check if file exists
      const linkPath = path.resolve(path.dirname(filepath), linkUrl);
      if (!fs.existsSync(linkPath)) {
        this.errors.push(`${filename}: Broken link "${linkText}" -> ${linkUrl}`);
      }
    }
  }

  /**
   * Check for proper heading hierarchy
   */
  checkHeadingHierarchy(content, filename) {
    const lines = content.split('\n');
    let previousLevel = 0;

    lines.forEach((line, index) => {
      const headingMatch = line.match(/^(#{1,6})\s+/);
      if (headingMatch) {
        const currentLevel = headingMatch[1].length;

        // Check if skipping levels (e.g., h1 -> h3)
        if (currentLevel > previousLevel + 1 && previousLevel !== 0) {
          this.warnings.push(
            `${filename}:${index + 1}: Heading level skipped (h${previousLevel} -> h${currentLevel})`
          );
        }

        previousLevel = currentLevel;
      }
    });
  }

  /**
   * Check for trailing whitespace
   */
  checkTrailingWhitespace(content, filename) {
    const lines = content.split('\n');
    const linesWithTrailing = [];

    lines.forEach((line, index) => {
      if (line.endsWith(' ') || line.endsWith('\t')) {
        linesWithTrailing.push(index + 1);
      }
    });

    if (linesWithTrailing.length > 0) {
      this.warnings.push(
        `${filename}: Found trailing whitespace on line(s): ${linesWithTrailing.slice(0, 5).join(', ')}${
          linesWithTrailing.length > 5 ? '...' : ''
        }`
      );
    }
  }

  /**
   * Check for proper list formatting
   */
  checkListFormatting(content, filename) {
    const lines = content.split('\n');
    let inList = false;

    lines.forEach((line, index) => {
      const isListItem = /^[\s]*[-*+]\s/.test(line);
      const isOrderedItem = /^[\s]*\d+\.\s/.test(line);
      const isEmpty = line.trim() === '';

      if (isListItem || isOrderedItem) {
        inList = true;
      } else if (inList && !isEmpty && !line.startsWith(' ') && !line.startsWith('\t')) {
        // List ended
        inList = false;
      }
    });
  }

  /**
   * Check for unclosed code blocks
   */
  checkCodeBlocks(content, filename) {
    const codeBlockMarkers = content.match(/```/g);
    
    if (codeBlockMarkers && codeBlockMarkers.length % 2 !== 0) {
      this.errors.push(`${filename}: Unclosed code block (uneven number of \`\`\` markers)`);
    }
  }

  /**
   * Check for multiple blank lines
   */
  checkBlankLines(content, filename) {
    const multipleBlankLines = /\n\n\n+/g;
    const matches = content.match(multipleBlankLines);

    if (matches) {
      this.warnings.push(
        `${filename}: Found ${matches.length} instance(s) of multiple consecutive blank lines`
      );
    }
  }

  /**
   * Check for proper table formatting
   */
  checkTables(content, filename) {
    const lines = content.split('\n');
    let inTable = false;
    let tableStartLine = 0;

    lines.forEach((line, index) => {
      // Check if line looks like a table
      if (line.includes('|')) {
        if (!inTable) {
          inTable = true;
          tableStartLine = index + 1;
        }

        // Check for consistent column count
        const columns = line.split('|').filter(cell => cell.trim() !== '');
        
        // Validate separator row (should have dashes)
        if (index > 0 && lines[index - 1].includes('|')) {
          const prevColumns = lines[index - 1].split('|').filter(cell => cell.trim() !== '');
          if (columns.length !== prevColumns.length && !line.match(/^[\s]*\|?[\s]*:?-+:?/)) {
            this.warnings.push(
              `${filename}:${index + 1}: Table may have inconsistent column count`
            );
          }
        }
      } else if (inTable && line.trim() !== '') {
        inTable = false;
      }
    });
  }

  /**
   * Validate a single file
   */
  validateFile(filepath) {
    const filename = path.basename(filepath);
    
    if (!fs.existsSync(filepath)) {
      this.errors.push(`File not found: ${filepath}`);
      return;
    }

    const content = fs.readFileSync(filepath, 'utf-8');

    // Skip empty files
    if (content.trim().length === 0) {
      this.warnings.push(`${filename}: File is empty`);
      return;
    }

    this.checkInternalLinks(content, filepath, filename);
    this.checkHeadingHierarchy(content, filename);
    this.checkTrailingWhitespace(content, filename);
    this.checkListFormatting(content, filename);
    this.checkCodeBlocks(content, filename);
    this.checkBlankLines(content, filename);
    this.checkTables(content, filename);
  }

  /**
   * Validate all markdown files in a directory
   */
  validateDirectory(dir) {
    if (!fs.existsSync(dir)) {
      console.log(`⚠️  Directory does not exist: ${dir}`);
      return { errors: 0, warnings: 0 };
    }

    const files = this.getMarkdownFiles(dir);

    if (files.length === 0) {
      console.log(`ℹ️  No markdown files found in ${dir}`);
      return { errors: 0, warnings: 0 };
    }

    console.log(`Validating ${files.length} markdown file(s)...\n`);

    files.forEach(file => this.validateFile(file));

    return this.report();
  }

  /**
   * Recursively get all markdown files
   */
  getMarkdownFiles(dir) {
    let results = [];
    const items = fs.readdirSync(dir);

    items.forEach(item => {
      const fullPath = path.join(dir, item);
      const stat = fs.statSync(fullPath);

      if (stat.isDirectory() && !item.startsWith('.') && item !== 'node_modules') {
        results = results.concat(this.getMarkdownFiles(fullPath));
      } else if (item.endsWith('.md')) {
        results.push(fullPath);
      }
    });

    return results;
  }

  /**
   * Print validation report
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
      console.log('✓ All markdown files are valid!');
    } else {
      console.log(`Summary: ${this.errors.length} error(s), ${this.warnings.length} warning(s)`);
    }

    return {
      errors: this.errors.length,
      warnings: this.warnings.length
    };
  }
}

// Run validator if executed directly
if (require.main === module) {
  const validator = new MarkdownValidator();
  const targetDir = process.argv[2] || path.join(__dirname, '..');
  
  const result = validator.validateDirectory(targetDir);
  
  // Exit with error code if there are errors
  if (result.errors > 0) {
    process.exit(1);
  }
}

module.exports = MarkdownValidator;
