import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Aside } from '../components/aside/aside';
import { Header } from '../components/header/header';

@Component({
  selector: 'app-layout',
  imports: [RouterOutlet, Aside, Header],
  templateUrl: './layout.html'
})
export class Layout {}
