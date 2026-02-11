import { useState } from 'react';
import { useBugs } from './useBugs';

export default function BugForm({ onSubmit }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [githubLink, setGithubLink] = useState(''); // Nouveau state pour le lien
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const { addBug } = useBugs();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    setIsSubmitting(true);
    setSuccessMessage('');
    try {
      // Intégration du githubLink dans l'objet envoyé
      const bugData = { 
        title: title.trim(), 
        description: description.trim(),
        githubLink: githubLink.trim(), // On ajoute le lien ici
        status: 'Open', // On s'assure qu'il commence comme "Ouvert"
        createdAt: new Date().toISOString()
      };
      
      // Save to localStorage via ton hook
      addBug(bugData);
      
      if (onSubmit) {
        await onSubmit(bugData);
      }
      
      // Reset du formulaire
      setTitle('');
      setDescription('');
      setGithubLink(''); // On vide le champ après succès
      setSuccessMessage('Bug reported successfully!');
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (error) {
      console.error('Failed to submit bug:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bug-form">
      <div className="bug-form-container">
        <h2 className="bug-form-title">Report a Bug</h2>

        {successMessage && (
          <div className="bug-form-success-message">
            {successMessage}
          </div>
        )}

        {/* Title Input */}
        <div className="bug-form-group">
          <label htmlFor="bug-title" className="bug-form-label">Title</label>
          <input
            id="bug-title"
            type="text"
            placeholder="Brief title of the bug"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="bug-form-input"
            required
          />
        </div>

        {/* GitHub Link Input - LE NOUVEAU CHAMP */}
        <div className="bug-form-group">
          <label htmlFor="bug-github" className="bug-form-label">GitHub Link (Optional)</label>
          <input
            id="bug-github"
            type="url"
            placeholder="https://github.com/user/repo/issues/1"
            value={githubLink}
            onChange={(e) => setGithubLink(e.target.value)}
            className="bug-form-input"
          />
        </div>

        {/* Description Input */}
        <div className="bug-form-group">
          <label htmlFor="bug-description" className="bug-form-label">Description</label>
          <textarea
            id="bug-description"
            placeholder="Detailed description of the bug"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="bug-form-textarea"
            rows="5"
          />
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isSubmitting || !title.trim()}
          className="bug-form-button"
        >
          {isSubmitting ? 'Submitting...' : 'Submit'}
        </button>
      </div>
    </form>
  );
}