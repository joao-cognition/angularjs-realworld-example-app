import { TestBed } from '@angular/core/testing';
import { ListPaginationComponent } from './list-pagination.component';

describe('ListPaginationComponent', () => {
  it('renders one link per page, marks the current one and emits clicks', async () => {
    const fixture = TestBed.createComponent(ListPaginationComponent);
    fixture.componentRef.setInput('totalPages', 3);
    fixture.componentRef.setInput('currentPage', 2);
    const emitted: number[] = [];
    fixture.componentInstance.pageChange.subscribe((p) => emitted.push(p));
    await fixture.whenStable();

    const items = Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('.page-item'));
    expect(items.map((li) => li.textContent?.trim())).toEqual(['1', '2', '3']);
    expect(items[1].classList).toContain('active');

    (items[2].querySelector('a') as HTMLAnchorElement).click();
    expect(emitted).toEqual([3]);
  });
});
