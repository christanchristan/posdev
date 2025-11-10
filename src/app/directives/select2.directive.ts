import { Directive, ElementRef, AfterViewInit, Input, EventEmitter, Output } from '@angular/core';

declare var $: any;

@Directive({
  selector: '[appSelect2]'

})
export class Select2Directive implements AfterViewInit {

  @Input() theme: string = 'bootstrap-5';
  @Input() placeholder: string = '';
  @Output() onSelectionChange = new EventEmitter<any>(); // New event emitter


  constructor(private el: ElementRef) { }

  ngAfterViewInit(): void {

    $(this.el.nativeElement).select2({
      theme: this.theme,
      width: '100%',
      placeholder: this.placeholder || $(this.el.nativeElement).data('placeholder')
    });
    $(this.el.nativeElement).on('change', (event: any) => {

      this.onSelectionChange.emit(event);
    });
  }


}
