#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

/**
 * Auto-generates Table of Contents from skill files
 */

const SKILLS_DIR = path.join(__dirname, 'skills');
const README_PATH = path.join(__dirname, 'README.md');
const CONFIG_PATH = path.join(__dirname, 'config', 'skill-metadata.json');

/**
 * Parse markdown file to extract metadata
 */
function parseSkillFile(filePath) {
  const content = fs.readFileSync(filePath, 'utf-8');
  const lines = content.split('\n');
  
  let title = '';
  let category = '';
  let description = '';
  
  // Extract title (first # heading)
  const titleMatch = content.match(/^#\s+(.+)$/m);
  if (titleMatch) {
    title = titleMatch[1].trim();
  }
  
  // Extract category (with or without HTML comment)
  let categoryMatch = content.match(/##\s+Category\s*\n.*?<!--.*?-->\s*\n\s*(.+)/s);
  if (!categoryMatch) {
    categoryMatch = content.match(/##\s+Category\s*\n\s*(.+)/);
  }
  if (categoryMatch) {
    category = categoryMatch[1].trim();
  }
  
  // Extract description
  const descMatch = content.match(/##\s+Description\s*\n(.+?)(?=\n##|\n$)/s);
  if (descMatch) {
    description = descMatch[1].trim().split('\n')[0];
  }
  
  return { title, category, description };
}

/**
 * Get all skill files from the skills directory
 */
function getSkillFiles() {
  if (!fs.existsSync(SKILLS_DIR)) {
    console.log('Skills directory does not exist yet.');
    return [];
  }
  
  return fs.readdirSync(SKILLS_DIR)
    .filter(file => file.endsWith('.md'))
    .map(file => {
      const filePath = path.join(SKILLS_DIR, file);
      const metadata = parseSkillFile(filePath);
      return {
        filename: file,
        ...metadata
      };
    });
}

/**
 * Group skills by category
 */
function groupByCategory(skills) {
  const grouped = {
    scientific: [],
    technical: [],
    business: [],
    creative: [],
    uncategorized: []
  };
  
  skills.forEach(skill => {
    const category = skill.category.toLowerCase();
    if (grouped[category]) {
      grouped[category].push(skill);
    } else {
      grouped.uncategorized.push(skill);
    }
  });
  
  return grouped;
}

/**
 * Load category metadata
 */
function loadCategoryMetadata() {
  if (fs.existsSync(CONFIG_PATH)) {
    const config = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf-8'));
    return config.categories;
  }
  return {};
}

/**
 * Generate TOC markdown
 */
function generateTOC(skills) {
  const categoryMeta = loadCategoryMetadata();
  const grouped = groupByCategory(skills);
  
  let toc = '# Favorite Claude Skills\n\n';
  toc += 'A curated collection of Claude AI skills, prompts, and techniques.\n\n';
  toc += `**Total Skills: ${skills.length}**\n\n`;
  
  toc += '## Table of Contents\n\n';
  
  // Generate TOC for each category
  Object.keys(grouped).forEach(category => {
    const categorySkills = grouped[category];
    if (categorySkills.length === 0) return;
    
    const meta = categoryMeta[category];
    const icon = meta ? meta.icon : '📝';
    const categoryName = meta ? meta.name : category.charAt(0).toUpperCase() + category.slice(1);
    
    toc += `### ${icon} ${categoryName}\n\n`;
    
    if (meta && meta.description) {
      toc += `*${meta.description}*\n\n`;
    }
    
    categorySkills.forEach(skill => {
      const link = `skills/${skill.filename}`;
      toc += `- [${skill.title}](${link})`;
      if (skill.description) {
        toc += ` - ${skill.description}`;
      }
      toc += '\n';
    });
    
    toc += '\n';
  });
  
  toc += '## Contributing\n\n';
  toc += 'Want to add your own skill? Check out [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.\n\n';
  
  toc += '## Getting Started\n\n';
  toc += '1. Browse skills by category above\n';
  toc += '2. Use the [skill template](templates/skill-template.md) to create new skills\n';
  toc += '3. Check [examples](examples/) for practical implementations\n\n';
  
  toc += '## License\n\n';
  toc += 'This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.\n';
  
  return toc;
}

/**
 * Update README with generated TOC
 */
function updateReadme() {
  const skills = getSkillFiles();
  const toc = generateTOC(skills);
  
  fs.writeFileSync(README_PATH, toc);
  console.log(`✓ README.md updated with ${skills.length} skills`);
  
  // Update metadata
  if (fs.existsSync(CONFIG_PATH)) {
    const config = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf-8'));
    config.metadata.totalSkills = skills.length;
    config.metadata.lastUpdated = new Date().toISOString().split('T')[0];
    fs.writeFileSync(CONFIG_PATH, JSON.stringify(config, null, 2));
    console.log('✓ Metadata updated');
  }
}

// Run the generator
if (require.main === module) {
  console.log('Generating Table of Contents...');
  updateReadme();
  console.log('Done!');
}

module.exports = { generateTOC, getSkillFiles, parseSkillFile };
