import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

/** Page footer with the link to the legal notice. */
@Component({
  selector: 'app-footer',
  imports: [RouterLink],
  templateUrl: './footer.html',
  styleUrl: './footer.scss',
})
export class Footer {
  readonly align = input<'left' | 'center'>('center');
}