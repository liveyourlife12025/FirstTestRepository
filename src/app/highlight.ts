import { Directive, ElementRef, HostListener, Input } from '@angular/core';

@Directive({
  selector: '[appHighlight]'
})
export class HighlightDirective {
  @Input('appHighlight') highlightColor: string = 'yellow';
  @Input() defaultColor: string = '';

  private originalBackgroundColor: string = '';

  constructor(private el: ElementRef) {}

  ngOnInit() {
    this.originalBackgroundColor = this.el.nativeElement.style.backgroundColor || '';
    this.setBackgroundColor(this.defaultColor || '');
  }

  @HostListener('mouseenter') onMouseEnter() {
    this.setBackgroundColor(this.highlightColor);
  }

  @HostListener('mouseleave') onMouseLeave() {
    this.setBackgroundColor(this.originalBackgroundColor);
  }

  private setBackgroundColor(color: string) {
    this.el.nativeElement.style.backgroundColor = color;
  }
}
