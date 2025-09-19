import { Component, OnInit, signal, inject, DestroyRef } from '@angular/core';
import { Place } from '../place.model';
import { PlacesContainerComponent } from '../places-container/places-container.component';
import { PlacesComponent } from '../places.component';
import { HttpClient } from '@angular/common/http';
import { catchError, map, throwError } from 'rxjs';
import { PlacesService } from '../places.service';

@Component({
  selector: 'app-user-places',
  standalone: true,
  templateUrl: './user-places.component.html',
  styleUrl: './user-places.component.css',
  imports: [PlacesContainerComponent, PlacesComponent],
})
export class UserPlacesComponent implements OnInit{
    isFetching = signal(false);
    error = signal('');
    private placesService = inject(PlacesService);
    private destroyRef = inject(DestroyRef);
    places = this.placesService.loadedUserPlaces;

    ngOnInit() { //something like constructor but for signals
      this.isFetching.set(true);
      //get creates an Observable, so we need to subscribe to it if we want to execute it
      const subscribtion = this.placesService.loadUserPlaces()
        .subscribe({
          error: (error: Error) => {
            console.log(error);
            this.error.set(error.message);
          },
          complete: () => {
            this.isFetching.set(false);
          }
        });
  
      //not neccesary, but good practice 
      this.destroyRef.onDestroy(() => {
        subscribtion.unsubscribe();
      })
    }

    onSelectDelete(selectedPlace: Place){
      const subscribtion = this.placesService.removeUserPlace(selectedPlace).subscribe({
        next: (resData => console.log(resData))
      })

      this.destroyRef.onDestroy(()=>{
        subscribtion.unsubscribe();
      })
    }
  
}
