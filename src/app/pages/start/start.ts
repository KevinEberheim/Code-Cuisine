import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Footer } from '../../components/footer/footer';

@Component({
  selector: 'app-start',
  imports: [RouterLink, Footer],
  templateUrl: './start.html',
  styleUrl: './start.scss',
})
export class Start {}
