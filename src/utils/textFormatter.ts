export const formatText = (text: string): string => {
  if (!text) return '';

  // Escape HTML so user-provided text cannot inject HTML or scripts.
  const escapeHtml = (value: string): string =>
    value.replace(/[&<>"']/g, (character: string): string => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    })[character] as string);

  // Only allow safe URL schemes and safe relative links.
  const isSafeHref = (url: string): boolean => {
    const href = url.trim();

    // Reject empty URLs, control characters and backslashes.
    if (!href || /[\u0000-\u001F\u007F\\]/.test(href))
      return false;

    // Allow HTTP and HTTPS links.
    if (/^https?:\/\//i.test(href)) {
      try {
        const parsedUrl = new URL(href);
        return parsedUrl.protocol === 'http:' || parsedUrl.protocol === 'https:';
      } catch {
        return false;
      }
    }

    // Allow email links.
    if (/^mailto:/i.test(href)) {
      try {
        return new URL(href).protocol === 'mailto:';
      } catch {
        return false;
      }
    }

    // Allow safe relative links, but reject protocol-relative URLs such as //example.com.
    if (href.startsWith('/') && !href.startsWith('//'))
      return true;
    if (href.startsWith('./') || href.startsWith('../') || href.startsWith('#'))
      return true;
    return false;
  };

  const escapedText = escapeHtml(text);
  const links: Array<[string, string]> = [];

  // Convert Markdown-style links into placeholders before formatting.
  let formattedText: string = escapedText.replace(
    /\[([^\]]+)\]\(([^)]+)\)/g,
    (match: string, label: string, url: string): string => {
      const href = url.trim();

      // Keep unsupported or unsafe links as ordinary escaped text.
      if (!isSafeHref(href))
        return match;

      let placeholder = `TEXTFORMATLINK${links.length}TOKEN`;

      // Avoid accidentally replacing text supplied by the user.
      while (escapedText.includes(placeholder)) {
        placeholder += 'X';
      }

      links.push([
        placeholder,
        `<a href="${href}" target="_blank" rel="noopener noreferrer" style="color: #1976d2; text-decoration: underline;">${label}</a>`,
      ]);

      return placeholder;
    }
  );

  // Handle bold: *text*
  formattedText = formattedText.replace(/\*([^*]+)\*/g, '<strong>$1</strong>');

  // Handle italics: _text_
  formattedText = formattedText.replace(/_([^_]+)_/g, '<em>$1</em>');

  // Handle highlight: `text`
  formattedText = formattedText.replace(/`([^`]+)`/g,
    '<span style="background-color: #ffeb3b; padding: 2px 4px; border-radius: 3px;">$1</span>'
  );

  // Handle underline: ~text~
  formattedText = formattedText.replace(/~([^~]+)~/g,
    '<span style="text-decoration: underline;">$1</span>'
  );

  // Handle bullet points: - followed by space
  formattedText = formattedText.replace(/^- (.+)$/gm, '• $1');

  // Convert line breaks to <br> tags.
  formattedText = formattedText.replace(/\n/g, '<br>');

  // Restore the generated links.
  return links.reduce(
    (result: string, [placeholder, link]: [string, string]): string =>
      result.split(placeholder).join(link),
    formattedText
  );
};