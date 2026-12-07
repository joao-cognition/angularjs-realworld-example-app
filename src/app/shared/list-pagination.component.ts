import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';

@Component({
  selector: 'app-list-pagination',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <nav>
      <ul class="pagination">
        @for (pageNumber of pages(); track pageNumber) {
          <li class="page-item" [class.active]="pageNumber === currentPage()">
            <a
              class="page-link"
              href=""
              (click)="$event.preventDefault(); pageChange.emit(pageNumber)"
              >{{ pageNumber }}</a
            >
          </li>
        }
      </ul>
    </nav>
  `,
})
export class ListPaginationComponent {
  readonly totalPages = input(0);
  readonly currentPage = input(1);
  readonly pageChange = output<number>();

  protected readonly pages = computed(() =>
    Array.from({ length: this.totalPages() }, (_, i) => i + 1),
  );
}
