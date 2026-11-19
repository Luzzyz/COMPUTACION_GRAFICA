import { Component } from '@angular/core';
import { Content } from '../content/content';
import { Footer } from '../footer/footer';
import { Header } from '../header/header';
import { Sidebar } from '../sidebar/sidebar';

@Component({
  imports: [Header, Sidebar, Content, Footer],
  selector: 'app-contenedor',
  styleUrl: './contenedor.css',
  templateUrl: './contenedor.html',
})
export class Contenedor {}
