import React, { useState } from 'react';
import { cn } from '../../utils/cn';

export interface CodeBlockProps {
  code: string;
  language?: string;
  showLineNumbers?: boolean;
  maxHeight?: number;
  filename?: string;
  className?: string;
}

/** Copy text to the clipboard, falling back to the deprecated execCommand
 *  path when the async Clipboard API is unavailable (insecure context,
 *  permission denied, old browsers, jsdom). Never throws: failures resolve
 *  to false so callers can surface an error state instead of an unhandled
 *  promise rejection. */
async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // fall through to the legacy path
  }
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    try {
      textarea.select();
      return document.execCommand('copy');
    } finally {
      textarea.remove();
    }
  } catch {
    return false;
  }
}

export const CodeBlock: React.FC<CodeBlockProps> = ({
  code = '',
  language = 'text',
  showLineNumbers = false,
  maxHeight = 400,
  filename,
  className,
}) => {
  const [copied, setCopied] = useState(false);
  const [copyFailed, setCopyFailed] = useState(false);

  const handleCopy = async () => {
    const ok = await copyToClipboard(code);
    if (ok) {
      setCopyFailed(false);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } else {
      // Fail visibly instead of silently doing nothing (or rejecting).
      setCopied(false);
      setCopyFailed(true);
      setTimeout(() => setCopyFailed(false), 2000);
    }
  };

  const lines = code.split('\n');

  return (
    <div className={cn('cn-code-block', className)}>
      <div className="cn-code-header">
        <div className="cn-code-lang">
          {filename && <span className="cn-code-filename">{filename}</span>}
          <span className="cn-code-language">{language}</span>
        </div>
        <button
          type="button"
          className="cn-code-copy"
          onClick={handleCopy}
          aria-label={copied ? 'Copied' : copyFailed ? 'Copy failed' : 'Copy code'}
        >
          {copied ? '✓ Copied' : copyFailed ? '✕ Copy failed' : '📋 Copy'}
        </button>
      </div>
      <pre className="cn-code-pre" style={{ maxHeight }}>
        <code className="cn-code-content">
          {showLineNumbers
            ? lines.map((line, i) => (
                <div key={i} className="cn-code-line">
                  <span className="cn-code-line-number">{i + 1}</span>
                  <span className="cn-code-line-text">{line}</span>
                </div>
              ))
            : code}
        </code>
      </pre>
    </div>
  );
};
