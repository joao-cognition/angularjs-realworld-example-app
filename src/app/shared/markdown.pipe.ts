import { Pipe, PipeTransform } from '@angular/core';
import { marked } from 'marked';

/** Renders markdown to HTML; bind the result with [innerHTML] so Angular's sanitizer strips unsafe markup. */
@Pipe({ name: 'markdown' })
export class MarkdownPipe implements PipeTransform {
  transform(value: string | null | undefined): string {
    const doc = new DOMParser().parseFromString(
      marked.parse(value ?? '', { async: false, gfm: true }),
      'text/html',
    );
    doc.querySelectorAll('a').forEach((a) => a.setAttribute('rel', 'noopener noreferrer'));
    return doc.body.innerHTML;
  }
}
