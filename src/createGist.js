import { exec } from 'child_process';
import { writeFileSync, unlinkSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { promisify } from 'util';

const execAsync = promisify(exec);

/**
 * Create a private GitHub Gist from a snippet using the gh CLI
 * @param {Object} snippet - Snippet object with title and content
 * @param {string} snippet.title - Gist title/description
 * @param {string} snippet.content - Gist content/code
 * @param {Object} options - Options
 * @param {boolean} options.private - Create private gist (default: true)
 * @param {string} options.filename - Filename for the gist (default: 'snippet.txt')
 * @returns {Promise<string>} Gist URL
 * @throws {Error} If gh CLI is not available or not authenticated
 */
export async function createGistFromSnippet(snippet, options = {}) {
  const {
    private: isPrivate = true,
    filename = 'snippet.txt',
  } = options;

  if (!snippet || !snippet.title || !snippet.content) {
    throw new Error('Snippet must have title and content');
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

  // Create temporary file
  const tempDir = tmpdir();
  const tempFile = join(tempDir, `gist-${Date.now()}-${filename}`);

  try {
    // Write content to temp file
    writeFileSync(tempFile, snippet.content);

    // Create gist with description
    const privateFlag = isPrivate ? '--private' : '';
    const command = `gh gist create ${privateFlag} --desc "${snippet.title}" "${tempFile}"`;

    const { stdout, stderr } = await execAsync(command);

    const gistUrl = stdout.trim();

    if (!gistUrl) {
      throw new Error('Failed to create gist: no URL returned');
    }

    return gistUrl;
  } catch (error) {
    throw new Error(`Failed to create gist: ${error.message}`);
  } finally {
    // Cleanup temp file
    try {
      unlinkSync(tempFile);
    } catch {
      // Ignore cleanup errors
    }
  }
}

/**
 * Create multiple gists from an array of snippets
 * @param {Array} snippets - Array of snippet objects
 * @param {Object} options - Options
 * @returns {Promise<Array>} Array of gist URLs
 */
export async function createGistsFromSnippets(snippets, options = {}) {
  if (!Array.isArray(snippets)) {
    throw new Error('Snippets must be an array');
  }

  const results = [];

  for (const snippet of snippets) {
    try {
      const url = await createGistFromSnippet(snippet, options);
      results.push({
        success: true,
        title: snippet.title,
        url,
      });
    } catch (error) {
      results.push({
        success: false,
        title: snippet.title,
        error: error.message,
      });
    }
  }

  return results;
}

/**
 * Create a gist and link it to a bug record
 * @param {Object} snippet - Snippet object
 * @param {Object} bug - Bug object to link to
 * @param {Object} prisma - Prisma client
 * @returns {Promise<Object>} Updated bug with gist URL
 */
export async function createGistAndLinkBug(snippet, bug, prisma) {
  if (!prisma) {
    throw new Error('Prisma client is required for linking');
  }

  try {
    const gistUrl = await createGistFromSnippet(snippet);

    // Update bug with gist URL in snippet or description
    const updatedBug = await prisma.bug.update({
      where: { id: bug.id },
      data: {
        description: `${bug.description}\n\nGist: ${gistUrl}`,
      },
    });

    return {
      success: true,
      bug: updatedBug,
      gistUrl,
    };
  } catch (error) {
    throw new Error(
      `Failed to create gist and link bug: ${error.message}`
    );
  }
}

/**
 * Example usage function
 */
export async function exampleUsage() {
  const exampleSnippet = {
    title: 'Login Form Fix',
    content: `function LoginForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  return (
    <form>
      <input 
        type="email" 
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Email" 
      />
      <input 
        type="password" 
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="Password" 
      />
      <button>Login</button>
    </form>
  );
}`,
  };

  try {
    console.log('Creating gist...');
    const gistUrl = await createGistFromSnippet(exampleSnippet);
    console.log(`✅ Gist created: ${gistUrl}`);
  } catch (error) {
    console.error(`❌ Error: ${error.message}`);
  }
}
