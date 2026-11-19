import { Component } from '@angular/core';
import { Contenedor } from './components/contenedor/contenedor';

@Component({
  imports: [Contenedor],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
}
