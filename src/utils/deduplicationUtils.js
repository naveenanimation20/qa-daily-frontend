// ========================================
// Frontend Article Deduplication Utility
// ========================================

/**
 * Normalize URL to detect duplicates
 * Removes www, trailing slashes, query params, protocol differences
 */
export const normalizeUrl = (url) => {
  if (!url) return '';
  
  try {
    // Remove protocol, www, trailing slashes, and common query params
    let normalized = url
      .toLowerCase()
      .replace(/^https?:\/\//, '')
      .replace(/^www\./, '')
      .replace(/\/$/, '')
      .split('?')[0]  // Remove all query parameters
      .split('#')[0]; // Remove hash fragments
    
    return normalized;
  } catch (error) {
    console.error('Error normalizing URL:', error);
    return url.toLowerCase();
  }
};

/**
 * Calculate similarity between two strings (for title matching)
 * Returns a score between 0 and 1
 */
export const calculateSimilarity = (str1, str2) => {
  if (!str1 || !str2) return 0;
  
  const s1 = str1.toLowerCase();
  const s2 = str2.toLowerCase();
  
  // Exact match
  if (s1 === s2) return 1;
  
  // Contains match
  if (s1.includes(s2) || s2.includes(s1)) {
    return 0.8;
  }
  
  // Levenshtein distance (simplified)
  const longer = s1.length > s2.length ? s1 : s2;
  const shorter = s1.length > s2.length ? s2 : s1;
  
  if (longer.length === 0) return 1;
  
  const editDistance = levenshteinDistance(longer, shorter);
  return (longer.length - editDistance) / longer.length;
};

/**
 * Simple Levenshtein distance calculation
 */
const levenshteinDistance = (str1, str2) => {
  const matrix = [];

  for (let i = 0; i <= str2.length; i++) {
    matrix[i] = [i];
  }

  for (let j = 0; j <= str1.length; j++) {
    matrix[0][j] = j;
  }

  for (let i = 1; i <= str2.length; i++) {
    for (let j = 1; j <= str1.length; j++) {
      if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1,
          matrix[i][j - 1] + 1,
          matrix[i - 1][j] + 1
        );
      }
    }
  }

  return matrix[str2.length][str1.length];
};

/**
 * Remove duplicate articles from an array
 * @param {Array} articles - Array of article objects
 * @param {Object} options - Deduplication options
 * @returns {Array} - Deduplicated articles
 */
export const deduplicateArticles = (articles, options = {}) => {
  const {
    byUrl = true,           // Remove exact URL duplicates
    byNormalizedUrl = true, // Remove similar URL duplicates (dev.to vs medium)
    byTitle = false,        // Remove similar title duplicates (experimental)
    titleThreshold = 0.85   // Similarity threshold for titles (0-1)
  } = options;

  if (!Array.isArray(articles) || articles.length === 0) {
    return articles;
  }

  const seen = new Set();
  const normalizedUrls = new Set();
  const uniqueArticles = [];

  for (const article of articles) {
    let isDuplicate = false;

    // Check exact URL duplicates
    if (byUrl && article.url) {
      if (seen.has(article.url)) {
        console.log('🚫 Duplicate URL removed:', article.url);
        isDuplicate = true;
      } else {
        seen.add(article.url);
      }
    }

    // Check normalized URL duplicates (catches dev.to, medium, etc.)
    if (!isDuplicate && byNormalizedUrl && article.url) {
      const normalized = normalizeUrl(article.url);
      if (normalizedUrls.has(normalized)) {
        console.log('🚫 Duplicate normalized URL removed:', article.url, '→', normalized);
        isDuplicate = true;
      } else {
        normalizedUrls.add(normalized);
      }
    }

    // Check similar title duplicates (optional, can be slow)
    if (!isDuplicate && byTitle && article.title) {
      for (const existingArticle of uniqueArticles) {
        const similarity = calculateSimilarity(article.title, existingArticle.title);
        if (similarity >= titleThreshold) {
          console.log('🚫 Similar title removed:', {
            new: article.title,
            existing: existingArticle.title,
            similarity: similarity.toFixed(2)
          });
          isDuplicate = true;
          break;
        }
      }
    }

    if (!isDuplicate) {
      uniqueArticles.push(article);
    }
  }

  console.log(`✅ Deduplication: ${articles.length} → ${uniqueArticles.length} articles (removed ${articles.length - uniqueArticles.length} duplicates)`);

  return uniqueArticles;
};

/**
 * React Hook for automatic deduplication
 */
export const useDeduplicatedArticles = (articles, options = {}) => {
  const [deduplicated, setDeduplicated] = React.useState([]);

  React.useEffect(() => {
    if (articles && articles.length > 0) {
      const unique = deduplicateArticles(articles, options);
      setDeduplicated(unique);
    } else {
      setDeduplicated(articles);
    }
  }, [articles, JSON.stringify(options)]);

  return deduplicated;
};

export default {
  normalizeUrl,
  calculateSimilarity,
  deduplicateArticles,
  useDeduplicatedArticles
};