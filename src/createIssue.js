import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

/**
 * Create a GitHub issue from a bug object using gh CLI
 * @param {Object} bug - Bug object with title, description, etc.
 * @param {string} bug.title - Issue title (required)
 * @param {string} bug.description - Issue body/description
 * @param {Array<string>} bug.tags - Tags to convert to labels
 * @param {string} bug.severity - Bug severity level
 * @param {string} bug.status - Bug status
 * @param {Object} options - Options
 * @param {string} options.repo - GitHub repo in format 'owner/repo'
 * @param {Array<string>} options.labels - Additional labels to add
 * @param {string} options.assignee - GitHub username to assign to
 * @param {string} options.milestone - Milestone name
 * @returns {Promise<Object>} Issue data with URL
 * @throws {Error} If gh CLI is not available or operation fails
 */
export async function createIssueFromBug(bug, options = {}) {
  if (!bug || !bug.title) {
    throw new Error('Bug object must have a title');
  }

  try {
    // Check if gh CLI is installed
    await execAsync('gh --version');
  } catch (error) {
    throw new Error(
      'GitHub CLI (gh) is not installed. Visit: https://cli.github.com/'
    );
  }

  try {
    // Check if authenticated
    await execAsync('gh auth status');
  } catch (error) {
    throw new Error('Not authenticated with GitHub. Run: gh auth login');
  }

  const {
    repo = '',
    labels: additionalLabels = [],
    assignee = '',
    milestone = '',
  } = options;

  // Build labels array
  const labels = ['bug'];

  // Add severity as label
  if (bug.severity) {
    labels.push(`severity-${bug.severity.toLowerCase()}`);
  }

  // Add tags as labels
  if (bug.tags) {
    const tags = Array.isArray(bug.tags)
      ? bug.tags
      : typeof bug.tags === 'string'
      ? JSON.parse(bug.tags)
      : [];

    tags.forEach((tag) => {
      if (tag) {
        labels.push(tag);
      }
    });
  }

  // Add additional labels from options
  labels.push(...additionalLabels);

  // Remove duplicates
  const uniqueLabels = [...new Set(labels)];

  // Build issue body
  let body = bug.description || '';

  if (bug.tags && Array.isArray(bug.tags)) {
    body += `\n\n**Tags:** ${bug.tags.join(', ')}`;
  }

  if (bug.severity) {
    body += `\n**Severity:** ${bug.severity}`;
  }

  if (bug.status) {
    body += `\n**Status:** ${bug.status}`;
  }

  if (bug.createdAt) {
    body += `\n**Reported:** ${new Date(bug.createdAt).toLocaleDateString()}`;
  }

  // Build gh issue create command
  let command = 'gh issue create';

  if (repo) {
    command += ` --repo ${repo}`;
  }

  command += ` --title "${bug.title.replace(/"/g, '\\"')}"`;
  command += ` --body "${body.replace(/"/g, '\\"').replace(/\n/g, '\\n')}"`;

  // Add labels
  uniqueLabels.forEach((label) => {
    command += ` --label "${label}"`;
  });

  // Add assignee if provided
  if (assignee) {
    command += ` --assignee ${assignee}`;
  }

  // Add milestone if provided
  if (milestone) {
    command += ` --milestone "${milestone}"`;
  }

  try {
    const { stdout } = await execAsync(command);

    // Parse issue URL from output
    const issueUrl = stdout.trim();

    return {
      success: true,
      url: issueUrl,
      title: bug.title,
      labels: uniqueLabels,
    };
  } catch (error) {
    throw new Error(`Failed to create issue: ${error.message}`);
  }
}

/**
 * Create multiple GitHub issues from an array of bugs
 * @param {Array} bugs - Array of bug objects
 * @param {Object} options - Options for issue creation
 * @returns {Promise<Array>} Array of issue results
 */
export async function createIssuesFromBugs(bugs, options = {}) {
  if (!Array.isArray(bugs)) {
    throw new Error('Bugs must be an array');
  }

  const results = [];

  for (const bug of bugs) {
    try {
      const result = await createIssueFromBug(bug, options);
      results.push({
        success: true,
        title: bug.title,
        ...result,
      });
    } catch (error) {
      results.push({
        success: false,
        title: bug.title,
        error: error.message,
      });
    }
  }

  return results;
}

/**
 * CLI-friendly version: accepts JSON from stdin or file
 * Usage: node createIssue.js < bug.json
 *   or: cat bug.json | node createIssue.js
 *   or: node createIssue.js --repo owner/repo --file bug.json
 */
export async function cliMain() {
  const args = process.argv.slice(2);

  let inputFile = null;
  let repo = '';

  // Parse command-line arguments
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--file') {
      inputFile = args[i + 1];
      i++;
    } else if (args[i] === '--repo') {
      repo = args[i + 1];
      i++;
    }
  }

  try {
    let jsonData;

    if (inputFile) {
      // Read from file
      const { readFileSync } = await import('fs');
      const content = readFileSync(inputFile, 'utf-8');
      jsonData = JSON.parse(content);
    } else if (process.stdin.isTTY) {
      // Interactive mode not supported
      console.error('Usage: node createIssue.js < bug.json');
      console.error('   or: cat bug.json | node createIssue.js');
      console.error('   or: node createIssue.js --repo owner/repo --file bug.json');
      process.exit(1);
    } else {
      // Read from stdin
      let input = '';
      for await (const chunk of process.stdin) {
        input += chunk;
      }
      jsonData = JSON.parse(input);
    }

    // Handle both single bug and array of bugs
    const bugs = Array.isArray(jsonData) ? jsonData : [jsonData];

    console.log(`Creating ${bugs.length} issue(s)...`);

    const results = await createIssuesFromBugs(bugs, { repo });

    // Print results
    results.forEach((result) => {
      if (result.success) {
        console.log(`✅ ${result.title}`);
        console.log(`   URL: ${result.url}`);
        console.log(`   Labels: ${result.labels.join(', ')}`);
      } else {
        console.error(`❌ ${result.title}`);
        console.error(`   Error: ${result.error}`);
      }
    });

    // Exit with error if any failed
    const hasFailed = results.some((r) => !r.success);
    process.exit(hasFailed ? 1 : 0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

/**
 * Example usage
 */
export async function exampleUsage() {
  const exampleBug = {
    title: 'Login page crashes on Safari',
    description:
      'When users attempt to log in on Safari, the page crashes with a console error. This affects all Safari users.',
    severity: 'high',
    status: 'open',
    tags: JSON.stringify(['browser-compatibility', 'critical', 'safari']),
    createdAt: new Date(),
  };

  try {
    console.log('Example: Creating issue from bug object...\n');
    console.log('Bug:', JSON.stringify(exampleBug, null, 2));
    console.log('\nTo create this issue, run:');
    console.log('  echo \'%s\' | node createIssue.js\n', JSON.stringify(exampleBug));

    const result = await createIssueFromBug(exampleBug, {
      repo: 'myusername/myrepo', // Change to your repo
    });

    console.log('✅ Issue created:');
    console.log(JSON.stringify(result, null, 2));
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

// Run CLI if executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  cliMain();
}
