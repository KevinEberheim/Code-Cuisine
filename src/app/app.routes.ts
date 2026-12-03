import { Routes } from '@angular/router';
import { Start } from './pages/start/start';
import { GenerateRecipe } from './pages/generate-recipe/generate-recipe';
import { Preferences } from './pages/preferences/preferences';
import { Loading } from './pages/loading/loading';
import { Results } from './pages/results/results';
import { readyGuard } from './guards/ready-guard';
import { RecipeView } from './pages/recipe-view/recipe-view';
import { Cookbook } from './pages/cookbook/cookbook';
import { Category } from './pages/category/category';

export const routes: Routes = [
    { path: '', component: Start },
    { path: 'generate-recipe', component: GenerateRecipe },
    { path: 'preferences', component: Preferences },
    { path: 'cookbook', component: Cookbook },
    { path: 'cookbook/:cuisine', component: Category },
    { path: 'loading', component: Loading, canActivate: [readyGuard] },
    { path: 'results/:batchId', component: Results },
    { path: 'recipe-view/:id', component: RecipeView },
    { path: '**', redirectTo: '' }
];