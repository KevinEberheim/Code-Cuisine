import { Routes } from '@angular/router';
import { Start } from './pages/start/start';
import { GenerateRecipe } from './pages/generate-recipe/generate-recipe';
import { Preferences } from './pages/preferences/preferences';
import { Loading } from './pages/loading/loading';
import { Results } from './pages/results/results';
import { readyGuard } from './guards/ready-guard';

export const routes: Routes = [
    { path: '', component: Start },
    { path: 'generate-recipe', component: GenerateRecipe },
    { path: 'preferences', component: Preferences },
    { path: 'loading', component: Loading, canActivate: [readyGuard] },
    { path: 'results/:batchId', component: Results },
    { path: '**', redirectTo: '' }
];