import { Component } from '@angular/core';
import { Footer1 } from '../footer1/footer1';
import { Footer2 } from '../footer2/footer2';
import { Footer3 } from '../footer3/footer3';

@Component({
  imports: [Footer1, Footer2, Footer3],
  selector: 'app-footer',
  styleUrl: './footer.css',
  templateUrl: './footer.html',
})
export class Footer {}
