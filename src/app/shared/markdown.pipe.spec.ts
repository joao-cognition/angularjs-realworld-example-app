import { MarkdownPipe } from './markdown.pipe';

describe('MarkdownPipe', () => {
  const pipe = new MarkdownPipe();

  it('renders markdown to HTML', () => {
    expect(pipe.transform('# Title\n\n**bold**')).toContain('<h1>Title</h1>');
    expect(pipe.transform('**bold**')).toContain('<strong>bold</strong>');
  });

  it('adds rel="noopener noreferrer" to links', () => {
    expect(pipe.transform('[x](https://example.com)')).toContain(
      '<a rel="noopener noreferrer" href="https://example.com">x</a>',
    );
  });

  it('handles empty input', () => {
    expect(pipe.transform(null)).toBe('');
  });
});
