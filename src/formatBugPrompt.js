/**
 * Formats a bug object into a prompt for 'gh copilot suggest'
 * @param {Object} bug - Bug object with title, description, severity, tags, etc.
 * @param {Object} options - Formatting options
 * @param {boolean} options.includeSeverity - Include severity level (default: true)
 * @param {boolean} options.includeTags - Include tags in prompt (default: true)
 * @param {boolean} options.includeContext - Add context clues (default: true)
 * @param {string} options.style - 'concise' or 'detailed' (default: 'detailed')
 * @returns {string} Formatted prompt for gh copilot suggest
 */
export function formatBugToPrompt(bug, options = {}) {
  const {
    includeSeverity = true,
    includeTags = true,
    includeContext = true,
    style = 'detailed',
  } = options;

  if (!bug || !bug.title) {
    throw new Error('Bug object must have a title');
  }

  const parts = [];

  // Main issue statement
  parts.push(`Fix: ${bug.title}`);

  // Description
  if (bug.description) {
    parts.push(`\nProblem: ${bug.description}`);
  }

  // Severity context
  if (includeSeverity && bug.severity) {
    const severityContext = {
      critical: 'This is a CRITICAL issue affecting core functionality.',
      high: 'This is a HIGH priority issue impacting multiple users.',
      medium: 'This is a MEDIUM priority issue affecting some functionality.',
      low: 'This is a LOW priority issue with minimal impact.',
    };

    if (severityContext[bug.severity.toLowerCase()]) {
      parts.push(`\n${severityContext[bug.severity.toLowerCase()]}`);
    }
  }

  // Tags as context clues
  if (includeTags && bug.tags) {
    const tags = Array.isArray(bug.tags)
      ? bug.tags
      : typeof bug.tags === 'string'
      ? JSON.parse(bug.tags)
      : [];

    if (tags.length > 0) {
      parts.push(`\nTags: ${tags.join(', ')}`);
    }
  }

  // Additional context
  if (includeContext) {
    const contextClues = [];

    if (bug.status) {
      contextClues.push(`Status: ${bug.status}`);
    }

    if (bug.createdAt) {
      const createdDate = new Date(bug.createdAt);
      contextClues.push(
        `Reported: ${createdDate.toLocaleDateString()}`
      );
    }

    if (contextClues.length > 0) {
      parts.push(`\n${contextClues.join(' | ')}`);
    }
  }

  // Add actionable suffix
  if (style === 'detailed') {
    parts.push('\n\nProvide a solution with code examples if applicable.');
  } else if (style === 'concise') {
    parts.push('\n\nSuggest a fix.');
  }

  return parts.join('');
}

/**
 * Formats multiple bugs into a batch prompt for suggestions
 * @param {Array} bugs - Array of bug objects
 * @param {Object} options - Formatting options
 * @returns {string} Batch prompt for gh copilot suggest
 */
export function formatBugBatchToPrompt(bugs, options = {}) {
  if (!Array.isArray(bugs) || bugs.length === 0) {
    throw new Error('Must provide at least one bug');
  }

  const style = options.style || 'concise';
  const parts = [];

  parts.push(`I have ${bugs.length} bug(s) to fix:\n`);

  bugs.forEach((bug, idx) => {
    parts.push(`\n${idx + 1}. ${bug.title}`);
    if (bug.description) {
      parts.push(`   - ${bug.description}`);
    }
    if (bug.severity) {
      parts.push(`   - Severity: ${bug.severity}`);
    }
  });

  if (style === 'detailed') {
    parts.push('\n\nProvide solutions for each bug with code examples.');
  } else {
    parts.push('\n\nSuggest fixes for all bugs.');
  }

  return parts.join('');
}

/**
 * Formats a bug with its linked snippet into a comprehensive prompt
 * @param {Object} bug - Bug object
 * @param {Object} snippet - Related snippet object (optional)
 * @returns {string} Comprehensive prompt including both bug and snippet context
 */
export function formatBugWithSnippetToPrompt(bug, snippet) {
  if (!bug || !bug.title) {
    throw new Error('Bug object must have a title');
  }

  const parts = [];

  parts.push(`Fix this bug:\n`);
  parts.push(`Title: ${bug.title}\n`);
  parts.push(`Description: ${bug.description || 'No description provided'}\n`);

  if (bug.severity) {
    parts.push(`Severity: ${bug.severity}\n`);
  }

  // Include snippet context if provided
  if (snippet) {
    parts.push(`\nRelated code snippet:\n`);
    parts.push(`Title: ${snippet.title}\n`);
    parts.push(`Content:\n\`\`\`\n${snippet.content}\n\`\`\`\n`);

    if (snippet.tags) {
      const tags = Array.isArray(snippet.tags)
        ? snippet.tags
        : typeof snippet.tags === 'string'
        ? JSON.parse(snippet.tags)
        : [];
      if (tags.length > 0) {
        parts.push(`Language/Tags: ${tags.join(', ')}\n`);
      }
    }
  }

  parts.push('\nProvide a fix with explanation and code examples.');

  return parts.join('');
}

/**
 * Formats a bug into a shell-friendly prompt string
 * (useful for piping to actual gh copilot suggest command)
 * @param {Object} bug - Bug object
 * @returns {string} Shell-escaped prompt
 */
export function formatBugToShellPrompt(bug) {
  const prompt = formatBugToPrompt(bug, {
    style: 'detailed',
    includeSeverity: true,
    includeTags: true,
  });

  // Escape for shell: replace double quotes, newlines become spaces
  return prompt
    .replace(/"/g, '\\"')
    .replace(/\n/g, ' ');
}

/**
 * Example usage function that shows how to use these formatters
 */
export function exampleUsage() {
  const exampleBug = {
    id: '1',
    title: 'Login page breaks on mobile',
    description: 'Users cannot enter credentials on mobile devices due to overlapping form fields',
    severity: 'high',
    status: 'open',
    tags: JSON.stringify(['mobile', 'ui', 'auth']),
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const exampleSnippet = {
    id: 's1',
    title: 'Login Form Component',
    content: `function LoginForm() {
  return (
    <form>
      <input type="email" placeholder="Email" />
      <input type="password" placeholder="Password" />
      <button>Login</button>
    </form>
  );
}`,
    tags: JSON.stringify(['react', 'javascript']),
  };

  console.log('=== Simple Bug Prompt ===');
  console.log(formatBugToPrompt(exampleBug));

  console.log('\n=== Concise Bug Prompt ===');
  console.log(formatBugToPrompt(exampleBug, { style: 'concise' }));

  console.log('\n=== Bug with Snippet Context ===');
  console.log(formatBugWithSnippetToPrompt(exampleBug, exampleSnippet));

  console.log('\n=== Shell-friendly Prompt ===');
  console.log(formatBugToShellPrompt(exampleBug));
}
