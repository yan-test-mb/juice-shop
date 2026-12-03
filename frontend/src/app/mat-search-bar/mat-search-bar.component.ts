import { AfterViewChecked,
  Component,
  ElementRef,
  forwardRef,
  HostBinding,
  input,
  type OnInit,
  output,
  viewChild, ChangeDetectionStrategy } from '@angular/core'
import { NG_VALUE_ACCESSOR, FormsModule } from '@angular/forms'
import { AbstractControlValueAccessor } from './abstract-value-accessor'
import { MatIconModule } from '@angular/material/icon'
import { MatButtonModule } from '@angular/material/button'

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-mat-search-bar',
  templateUrl: './mat-search-bar.component.html',
  styleUrls: ['./mat-search-bar.component.scss'],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => MatSearchBarComponent),
      multi: true
    }
  ],
  imports: [FormsModule, MatIconModule, MatButtonModule]
})
export class MatSearchBarComponent extends AbstractControlValueAccessor
  implements OnInit, AfterViewChecked {
  readonly inputElement = viewChild<ElementRef>('input')

  readonly placeholder = input('')
  readonly alwaysOpen = input(false)
  readonly onBlur = output<string>()
  readonly onClose = output<void>()
  readonly onEnter = output<string>()
  readonly onFocus = output<string>()
  readonly onOpen = output<void>()

  searchVisible = false
  private pendingFocus = false

  /** @returns Whether the search input is currently visible. */
  @HostBinding('class.search-expanded') get expanded () {
    return this.searchVisible
  }

  /** @returns Nothing; sets up the mat search bar view. */
  ngOnInit (): void {
    if (this.alwaysOpen()) {
      this.searchVisible = true
    }
  }

  /** @returns Nothing; applies pending search-input focus after the view updates. */
  ngAfterViewChecked (): void {
    const el = this.inputElement()
    if (this.pendingFocus && el) {
      el.nativeElement.focus()
      this.pendingFocus = false
    }
  }

  /** @returns Nothing; closes the mat search bar. */
  public close (): void {
    if (!this.alwaysOpen()) {
      this.searchVisible = false
    }
    this.value = ''
    this.updateChanges()
    this.onClose.emit()
  }

  /** @returns Nothing; opens the mat search bar. */
  public open (): void {
    this.searchVisible = true
    this.pendingFocus = true
    this.onOpen.emit()
  }

  /**
   * @param searchValue - Search value supplied to the on blurring operation.
   * @returns Nothing; handles the blurring event.
   */
  onBlurring (searchValue: string) {
    if (!searchValue && !this.alwaysOpen()) {
      this.searchVisible = false
    }
    this.onBlur.emit(searchValue)
  }

  /**
   * @param searchValue - Search value supplied to the on enterring operation.
   * @returns Nothing; handles the enterring event.
   */
  onEnterring (searchValue: string) {
    this.onEnter.emit(searchValue)
  }

  /**
   * @param searchValue - Search value supplied to the on focussing operation.
   * @returns Nothing; handles the focussing event.
   */
  onFocussing (searchValue: string) {
    this.onFocus.emit(searchValue)
  }
}
