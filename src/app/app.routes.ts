import { Routes } from '@angular/router';
import { AppComponent } from './app.component';
import { AboutPageComponent } from './about-page/about-page.component';
import { PhotosPageComponent } from './photos-page/photos-page.component';
import { WritingPageComponent } from './writing-page/writing-page.component';
import { GamesPageComponent } from './games-page/games-page.component';
import { HomePageComponent } from './home-page/home-page.component';
import { MapPageComponent } from './map-page/map-page.component';
import { ShopPageComponent } from './shop-page/shop-page.component';
import { ArticlesPageComponent } from './articles-page/articles-page.component';
import { ArticleComponent } from './article/article.component';
import { PoemsPageComponent } from './poems-page/poems-page.component';
import { PoemComponent } from './poem/poem.component';

export const routes: Routes = [
  { path: '', component: HomePageComponent },
  { path: 'about', component: AboutPageComponent },
  { path: 'photos', component: PhotosPageComponent },
  { path: 'writing', component: WritingPageComponent },
  { path: 'writing/articles', component: ArticlesPageComponent },
  { path: 'writing/articles/:id', component: ArticleComponent },
  { path: 'writing/poems', component: PoemsPageComponent },
  { path: 'writing/poems/:id', component: PoemComponent },
  { path: 'games', component: GamesPageComponent },
  { path: 'map', component: MapPageComponent },
  { path: 'shop', component: ShopPageComponent }
];
