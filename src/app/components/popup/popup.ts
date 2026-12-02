import { Component, inject, input } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { PopupContent } from '../../models/popup-content';

/** Modal pop-up with a message and one action. */
@Component({
  selector: 'app-popup',
  imports: [RouterLink],
  templateUrl: './popup.html',
  styleUrl: './popup.scss',
  host: { '(document:keydown.escape)': 'close()' },
})
export class Popup {
  private readonly router = inject(Router);
  readonly content = input.required<PopupContent>();

  /** Leaves the page towards the target of the pop-up. */
  close(): void {
    this.router.navigateByUrl(this.content().target);
  }
}