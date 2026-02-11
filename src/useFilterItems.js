import { useMemo } from 'react';

/**
 * Hook to filter an array of bugs/snippets by multiple criteria
 * @param {Array} items - Array of bug or snippet objects
 * @param {Object} filters - Filter options
 * @param {Array<string>} filters.tags - Tags to filter by (OR logic: matches any tag)
 * @param {string} filters.type - Type filter: 'bug' or 'snippet'
 * @param {string} filters.language - Language to filter by (if applicable)
 * @param {string} filters.severity - Bug severity: 'low', 'medium', 'high', 'critical'
 * @param {string} filters.status - Bug status: 'open', 'in-progress', 'closed'
 * @param {string} filters.searchText - Text to search in title/description/content
 * @returns {Array} Filtered array of items
 */
export function useFilterItems(items = [], filters = {}) {
  return useMemo(() => {
    if (!items || items.length === 0) return [];

    return items.filter((item) => {
      const {
        tags = [],
        type = null,
        language = null,
        severity = null,
        status = null,
        searchText = '',
      } = filters;

      // Filter by type
      if (type) {
        const itemType = item.snippet ? 'bug' : 'snippet';
        if (itemType !== type) return false;
      }

      // Filter by tags (OR logic: match any tag)
      if (tags && tags.length > 0) {
        const itemTags = Array.isArray(item.tags)
          ? item.tags
          : typeof item.tags === 'string'
          ? JSON.parse(item.tags)
          : [];

        const hasMatchingTag = tags.some((tag) =>
          itemTags.some((itemTag) =>
            itemTag.toLowerCase().includes(tag.toLowerCase())
          )
        );

        if (!hasMatchingTag) return false;
      }

      // Filter by language (for snippets)
      if (language && item.language) {
        if (item.language.toLowerCase() !== language.toLowerCase())
          return false;
      }

      // Filter by severity (for bugs)
      if (severity && item.severity) {
        if (item.severity.toLowerCase() !== severity.toLowerCase())
          return false;
      }

      // Filter by status (for bugs)
      if (status && item.status) {
        if (item.status.toLowerCase() !== status.toLowerCase())
          return false;
      }

      // Filter by search text
      if (searchText) {
        const query = searchText.toLowerCase();
        const searchableText = `${item.title || ''} ${
          item.description || ''
        } ${item.content || ''}`.toLowerCase();

        if (!searchableText.includes(query)) return false;
      }

      return true;
    });
  }, [items, filters]);
}

/**
 * Hook to get unique tags from an array of items
 * @param {Array} items - Array of bug or snippet objects
 * @returns {Array<string>} Array of unique tags
 */
export function useUniqueTags(items = []) {
  return useMemo(() => {
    const tagSet = new Set();

    items.forEach((item) => {
      const tags = Array.isArray(item.tags)
        ? item.tags
        : typeof item.tags === 'string'
        ? JSON.parse(item.tags)
        : [];

      tags.forEach((tag) => tagSet.add(tag));
    });

    return Array.from(tagSet).sort();
  }, [items]);
}

/**
 * Hook to get filter statistics
 * @param {Array} items - Array of bug or snippet objects
 * @returns {Object} Statistics object with counts
 */
export function useFilterStats(items = []) {
  return useMemo(() => {
    const stats = {
      total: items.length,
      bugs: 0,
      snippets: 0,
      languages: {},
      severities: {},
      statuses: {},
      tags: {},
    };

    items.forEach((item) => {
      // Count by type
      if (item.snippet) {
        stats.bugs++;
      } else {
        stats.snippets++;
      }

      // Count languages
      if (item.language) {
        stats.languages[item.language] =
          (stats.languages[item.language] || 0) + 1;
      }

      // Count severities
      if (item.severity) {
        stats.severities[item.severity] =
          (stats.severities[item.severity] || 0) + 1;
      }

      // Count statuses
      if (item.status) {
        stats.statuses[item.status] = (stats.statuses[item.status] || 0) + 1;
      }

      // Count tags
      const tags = Array.isArray(item.tags)
        ? item.tags
        : typeof item.tags === 'string'
        ? JSON.parse(item.tags)
        : [];

      tags.forEach((tag) => {
        stats.tags[tag] = (stats.tags[tag] || 0) + 1;
      });
    });

    return stats;
  }, [items]);
}
