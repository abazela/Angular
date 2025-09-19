import { inject, Injectable, signal } from '@angular/core';

import { Place } from './place.model';
import { HttpClient } from '@angular/common/http';
import { catchError, map, throwError, tap } from 'rxjs';
import { ErrorService } from '../shared/error.service';

@Injectable({
  providedIn: 'root',
})
export class PlacesService {
  private errorService = inject(ErrorService);
  private httpClient = inject(HttpClient);
  private userPlaces = signal<Place[]>([]);

  loadedUserPlaces = this.userPlaces.asReadonly();

  private fetchPlaces(url: string, errorMessage: string) {
    return this.httpClient
      .get<{ places: Place[] }>(url)
      .pipe(
        map((resData) => resData.places),
        catchError((error) => {
          return throwError(
            () =>
              new Error(errorMessage)
          )
        })
      )
  }

  loadAvailablePlaces() {
    return this.fetchPlaces('http://localhost:3000/places',
      'Something went wrong while fetching places. Try again :)');
  }

  //observable that when subscribed to, fetches the user places and updates the signal
  loadUserPlaces() {
    return this.fetchPlaces('http://localhost:3000/user-places',
      'Something went wrong while fetching ur fav places. Try again :)'
      //tap is like subscribe but it doesn't execute the observable (we still need to subscribe to it
      // to execute it)
      // it will just perform wanted effects when the observable is changed
    ).pipe(
      tap({
        next: (userPlaces) => this.userPlaces.set(userPlaces),
        //userPlaces is set to userPlaces that we got from observable
      })
    );
  }

  addPlaceToUserPlaces(place: Place) {
    const prevPlaces = this.userPlaces();

    //only if we dont have the place already stored we want to update
    if (!prevPlaces.some((p) => p.id === place.id)){
      this.userPlaces.set([...prevPlaces, place])
    }

    return this.httpClient.put('http://localhost:3000/user-places/', {
      placeId: place.id,
    }).pipe(
      catchError(error => {
        //roll back when error, set to previous values
        this.userPlaces.set(prevPlaces);
        this.errorService.showError('Failed to store selected place')
        return throwError(() => new Error('Failed to store selected place'))
      })
    )
  }

  removeUserPlace(place: Place) { 
    const prevPlaces = this.userPlaces();

    if (prevPlaces.some((p) => p.id === place.id)){
      this.userPlaces.set(prevPlaces.filter(p => p.id !== place.id))
      //filters out all places except the one with the same id 
    }

    return this.httpClient.delete('http://localhost:3000/user-places/' + place.id
    ).pipe(
      catchError(error => {
        this.userPlaces.set(prevPlaces);
        this.errorService.showError('Failed to delete place')
        return throwError(() => new Error('Failed to delete place'))
      }
      )
    )

  }


}
