// Interface cho Place từ API
export interface Place {
  id: number
  parentId: number
  type: string
  name: string
  level: number
  code: string
}

// Request params cho search places
export interface SearchPlacesParams {
  term: string
}

// Response cho list places
export interface PlacesResponse {
  data?: Array<Place>
  places?: Array<Place>
}
