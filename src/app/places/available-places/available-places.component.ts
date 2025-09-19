import { Component, DestroyRef, inject, signal } from '@angular/core';
import { OnInit } from '@angular/core';
import { Place } from '../place.model';
import { PlacesComponent } from '../places.component';
import { PlacesContainerComponent } from '../places-container/places-container.component';
import { HttpClient } from '@angular/common/http';
import { catchError, map, throwError } from 'rxjs';
import { PlacesService } from '../places.service';

@Component({
  selector: 'app-available-places',
  standalone: true,
  templateUrl: './available-places.component.html',
  styleUrl: './available-places.component.css',
  imports: [PlacesComponent, PlacesContainerComponent],
})
export class AvailablePlacesComponent implements OnInit {
  places = signal<Place[] | undefined>(undefined);
  isFetching = signal(false);
  error = signal('');
  private placesServise = inject(PlacesService)
  private destroyRef = inject(DestroyRef);

  ngOnInit() { //something like constructor but for signals
    this.isFetching.set(true);
    //get creates an Observable, so we need to subscribe to it if we want to execute it
    const subscribtion = 
      this.placesServise.loadAvailablePlaces().subscribe({
        next: (places) => {
          this.places.set(places)
        },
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
    });
  }

  onSelectPlace(selectedPlace: Place){
    const subscribtion = this.placesServise.addPlaceToUserPlaces(selectedPlace).subscribe({
      next: (resData) => console.log(resData)
    });

     this.destroyRef.onDestroy(() => {
      subscribtion.unsubscribe();
    });
  }
}
