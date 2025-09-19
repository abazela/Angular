import { bootstrapApplication } from '@angular/platform-browser';

import { AppComponent } from './app/app.component';
import { provideHttpClient } from '@angular/common/http';


bootstrapApplication(AppComponent, {
    providers: [provideHttpClient()] //to enable HttpClient for the whole app
}).catch((err) => console.error(err));
