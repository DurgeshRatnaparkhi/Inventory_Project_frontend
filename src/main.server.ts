import { bootstrapApplication } from '@angular/platform-browser';
import { AppComponent } from './app/app.component';
import { provideServerRendering } from '@angular/platform-server';
import { serverRoutes } from './app/app.routes.server';

export default bootstrapApplication(AppComponent, {
  providers: [
    provideServerRendering(),
    // Add any other providers you need here
  ]
});
