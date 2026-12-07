import { Pipe, PipeTransform } from '@angular/core';
import { marked } from 'marked';

/** Renders markdown to HTML; bind the result with [innerHTML] so Angular's sanitizer strips unsafe markup. */
@Pipe({ name: 'markdown' })
export class MarkdownPipe implements PipeTransform {
  transform(value: string | null | undefined): string {
    return marked
      .parse(value ?? '', { async: false, gfm: true })
      .replaceAll('<a href=', '<a rel="noopener noreferrer" href=');
  }
}
