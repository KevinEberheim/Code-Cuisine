import { Location } from '@angular/common';
import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Logo } from '../../components/logo/logo';
import { Icon } from '../../components/icon/icon';

/** Legal notice page. */
@Component({
  selector: 'app-impressum',
  imports: [Logo, Icon],
  templateUrl: './impressum.html',
  styleUrl: './impressum.scss',
})
export class Impressum {
  private readonly location = inject(Location);
  private readonly router = inject(Router);

  /** Goes back to the page the user came from, or to the start page. */
  back(): void {
    if (window.history.length > 1) this.location.back();
    else void this.router.navigateByUrl('/');
  }
}