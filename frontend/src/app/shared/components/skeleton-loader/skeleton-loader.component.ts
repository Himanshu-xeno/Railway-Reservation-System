import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-skeleton-loader',
  standalone: true,
  templateUrl: './skeleton-loader.component.html',
  styleUrl: './skeleton-loader.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SkeletonLoaderComponent {
  readonly lines = input<number>(3);
  readonly height = input<string>('18px');

  protected readonly lineArray = computed(() =>
    Array.from({ length: this.lines() }, (_, i) => i)
  );
}
