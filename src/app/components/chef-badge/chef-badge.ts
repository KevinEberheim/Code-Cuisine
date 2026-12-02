import { Component, computed, input } from '@angular/core';

const CHEFS: Record<number, { icon: string; color: string }> = {
  1: { icon: 'chef-hat', color: 'var(--chef-1)' },
  2: { icon: 'chef-tools', color: 'var(--chef-2)' },
  3: { icon: 'chef-apron', color: 'var(--chef-3)' },
  4: { icon: 'chef-toque', color: 'var(--chef-4)' },
};

/** Label with icon and color for one cooking helper. */
@Component({
  selector: 'app-chef-badge',
  templateUrl: './chef-badge.html',
  styleUrl: './chef-badge.scss',
})
export class ChefBadge {
  readonly chef = input.required<number>();
  readonly look = computed(() => CHEFS[this.chef()] ?? CHEFS[1]);
}