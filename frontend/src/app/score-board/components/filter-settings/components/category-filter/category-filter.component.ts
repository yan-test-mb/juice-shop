import { Component, EventEmitter, Input, type OnChanges, type OnInit, Output, ChangeDetectionStrategy } from '@angular/core'
import { type EnrichedChallenge } from '../../../../types/EnrichedChallenge'
import { DEFAULT_FILTER_SETTING } from '../../../../filter-settings/FilterSetting'
import { TranslateModule } from '@ngx-translate/core'
import { MatTooltip } from '@angular/material/tooltip'
import { NgClass } from '@angular/common'

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'category-filter',
  templateUrl: './category-filter.component.html',
  styleUrls: ['./category-filter.component.scss'],
  imports: [NgClass, MatTooltip, TranslateModule]
})
export class CategoryFilterComponent implements OnInit, OnChanges {
  public availableCategories = new Set<string>()

  @Input()
    allChallenges: EnrichedChallenge[]

  @Input()
    categories: string[]

  @Output()
    categoriesChange = new EventEmitter<string[]>()

  /** @returns Nothing; sets up the category filter view. */
  ngOnInit (): void {
    this.availableCategories = CategoryFilterComponent.getAvailableCategories(this.allChallenges)
  }

  /** @returns Nothing; updates derived state after Angular changes the inputs. */
  ngOnChanges () {
    this.availableCategories = CategoryFilterComponent.getAvailableCategories(this.allChallenges)
  }

  /**
   * @param allChallenges - All challenges to process in order.
   * @returns The distinct categories available to filter.
   */
  public static getAvailableCategories (allChallenges: EnrichedChallenge[]) {
    return new Set(allChallenges.map((challenge) => challenge.category))
  }

  /**
   * @param category - Category to toggle or check.
   * @returns Nothing; toggles the category selected.
   */
  public toggleCategorySelected (category: string) {
    if (this.isCategorySelected(category)) {
      this.categories = this.categories.filter((c) => c !== category)
    } else {
      this.categories.push(category)
    }
    this.categoriesChange.emit(this.categories)
  }

  /**
   * @param category - Category to toggle or check.
   * @returns Whether the supplied category is in the active filter.
   */
  public isCategorySelected (category: string) {
    return this.categories.includes(category)
  }

  /** @returns Whether every available category is selected. */
  public isAllCategoriesSelected () {
    return (this.categories.length === 0)
  }

  /** @returns Nothing; resets the category filter. */
  public resetCategoryFilter () {
    this.categories = DEFAULT_FILTER_SETTING.categories
    this.categoriesChange.emit(this.categories)
  }
}
