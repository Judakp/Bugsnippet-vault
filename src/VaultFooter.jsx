import { useEffect, useState } from 'react';

const VAULT_PHRASES = [
  "Errors are lessons in disguise",
  "Debug with intention, not frustration",
  "Every bug fixed is progress made",
  "The best code is tested code",
  "Stack traces tell stories, listen to them",
  "Bugs are features you haven't fixed yet",
  "Your error message is your first clue",
  "Yesterday's bug, today's wisdom",
  "Errors don't lie—they're honest feedback",
  "You are the best debugger you know",
  "In code we trust, in bugs we learn",
  "A snippet saved is a bug prevented",
  "Clean vault, clear mind",
  "Organize your chaos, master your bugs",
  "Fix one bug, inspire a thousand",
];

export default function VaultFooter({ showLinks = true, showYear = true }) {
  const [phrase, setPhrase] = useState('');

  useEffect(() => {
    // Select random phrase on mount
    const randomPhrase =
      VAULT_PHRASES[Math.floor(Math.random() * VAULT_PHRASES.length)];
    setPhrase(randomPhrase);
  }, []);

  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer">
      {/* Main footer content */}
      <div className="footer-content">
        {/* Phrase section */}
        <div className="footer-phrase">
          <p>
            {phrase}
          </p>
        </div>

        {/* Footer grid */}
        <div className="footer-grid">
          {/* Branding */}
          <div>
            <h3 className="footer-section-title">BugSnippet Vault</h3>
            <p className="footer-section-description">
              Organize, track, and conquer your bugs with ease.
            </p>
          </div>

          {/* Quick Links */}
          {showLinks && (
            <div>
              <h4 className="footer-section-subtitle">
                Quick Links
              </h4>
              <ul className="footer-links">
                <li>
                  <a
                    href="#bugs"
                    className="footer-link"
                  >
                    My Bugs
                  </a>
                </li>
                <li>
                  <a
                    href="#snippets"
                    className="footer-link"
                  >
                    Snippets
                  </a>
                </li>
                <li>
                  <a
                    href="#stats"
                    className="footer-link"
                  >
                    Statistics
                  </a>
                </li>
              </ul>
            </div>
          )}

          {/* Social/Resources */}
          <div>
            <h4 className="footer-section-subtitle">
              Resources
            </h4>
            <ul className="footer-links">
              <li>
                <a
                  href="https://cli.github.com"
                  className="footer-link"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub CLI
                </a>
              </li>
              <li>
                <a
                  href="https://docs.github.com"
                  className="footer-link"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub Docs
                </a>
              </li>
              <li>
                <a
                  href="https://copilot.github.com"
                  className="footer-link"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub Copilot
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom section */}
        <div className="footer-bottom">
          <p>
            {showYear && `© ${currentYear} BugSnippet Vault. `}
            Made with code and coffee.
          </p>
          <p className="footer-bottom-text">v1.0.0 • Built with React & CSS</p>
        </div>
      </div>
    </footer>
  );
}

/**
 * Minimal variant - just the phrase
 */
export function VaultFooterMinimal() {
  const [phrase, setPhrase] = useState('');

  useEffect(() => {
    const randomPhrase =
      VAULT_PHRASES[Math.floor(Math.random() * VAULT_PHRASES.length)];
    setPhrase(randomPhrase);
  }, []);

  return (
    <footer className="footer-minimal">
      <div className="footer-minimal-content">
        <p className="footer-minimal-phrase">
          {phrase}
        </p>
      </div>
    </footer>
  );
}

/**
 * Divider variant - phrase between horizontal lines
 */
export function VaultFooterDivider() {
  const [phrase, setPhrase] = useState('');

  useEffect(() => {
    const randomPhrase =
      VAULT_PHRASES[Math.floor(Math.random() * VAULT_PHRASES.length)];
    setPhrase(randomPhrase);
  }, []);

  return (
    <footer className="footer-divider">
      <div className="footer-divider-content">
        <div className="footer-divider-wrapper">
          <div className="footer-divider-line"></div>
          <p className="footer-divider-phrase">
            {phrase}
          </p>
          <div className="footer-divider-line-right"></div>
        </div>
      </div>
    </footer>
  );
}
