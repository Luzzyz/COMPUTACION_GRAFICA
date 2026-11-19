import { Component } from '@angular/core';
import { Buscador } from '../buscador/buscador';
import { Logo } from '../logo/logo';

@Component({
  imports: [Logo, Buscador],
  selector: 'app-header',
  styleUrl: './header.css',
  templateUrl: './header.html',
})
export class Header {}
