import { Routes } from '@angular/router';

import { EntrepreneurComponent } from './entrepreneur/entrepreneur.component';

export const routes: Routes = [
  { path: '', redirectTo: 'groupe', pathMatch: 'full' },
  { path: ':section', component: EntrepreneurComponent },
  { path: '**', redirectTo: 'groupe' },
];
