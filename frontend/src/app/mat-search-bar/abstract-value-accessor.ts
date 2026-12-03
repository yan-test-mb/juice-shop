import { type ControlValueAccessor } from '@angular/forms'

export abstract class AbstractControlValueAccessor
implements ControlValueAccessor {
  value: string

  /**
   * Invoked when the model has been changed
   * @returns Nothing; handles the change event.
   */
  onChange: (_: any) => void = () => {}
  /**
   * Invoked when the model has been touched
   * @returns Nothing; handles the touched event.
   */
  onTouched: () => void = () => {}
  /**
   * Method that is invoked on an update of a model.
   * @returns Nothing; updates the changes.
   */
  updateChanges () {
    this.onChange(this.value)
  }

  /**
   * Writes a new item to the element.
   * @param value the value
   * @returns Nothing; updates the view from the value supplied by Angular forms.
   */
  writeValue (value: string): void {
    this.value = value
    this.updateChanges()
  }

  /**
   * Registers a callback function that should be called when the control's value changes in the UI.
   * @param fn
   * @param fn - Callback to invoke when the control’s value changes.
   * @returns Nothing; stores the callback for changes to the control value.
   */
  registerOnChange (fn: any): void {
    this.onChange = fn
  }

  /**
   * Registers a callback function that should be called when the control receives a blur event.
   * @param fn
   * @param fn - Callback to invoke when the control is touched.
   * @returns Nothing; stores the callback for the touched state.
   */
  registerOnTouched (fn: any): void {
    this.onTouched = fn
  }
}
