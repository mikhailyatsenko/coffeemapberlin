import { gql } from '@apollo/client';

export const GET_PLACES = gql`
  query GetPlaces($limit: Int, $offset: Int) {
    places(limit: $limit, offset: $offset) {
      places {
        id
        type
        geometry {
          type
          coordinates
        }
        properties {
          id
          name
          description
          address
          image
          instagram
          averageRating
          ratingCount
          isFavorite
          neighborhood
          openingHours {
            day
            hours
          }
          googleId
          shortlistIds
        }
      }
      total
    }
  }
`;

export const GET_FAVORITE_PLACES = gql`
  query GetFavoritePlaces {
    favoritePlaces {
      id
      name
      address
      image
      instagram
      averageRating
      isFavorite
      neighborhood
      googleId
    }
  }
`;

export const GET_PLACE = gql`
  query Place($placeId: ID!) {
    place(placeId: $placeId) {
      id
      geometry {
        type
        coordinates
      }
      properties {
        id
        name
        description
        address
        images
        instagram
        averageRating
        isFavorite
        neighborhood
        ortsteil {
          id
        }
        ratingCount
        googleId
        businessStatus
        openingHours {
          day
          hours
        }
        additionalInfo
        features {
          id
          label
        }
        phone
        website
        characteristicCounts {
          deliciousFilterCoffee {
            pressed
            count
          }
          pleasantAtmosphere {
            pressed
            count
          }
          friendlyStaff {
            pressed
            count
          }
          freeWifi {
            pressed
            count
          }
          yummyEats {
            pressed
            count
          }
          affordablePrices {
            pressed
            count
          }
          petFriendly {
            pressed
            count
          }
          outdoorSeating {
            pressed
            count
          }
        }
      }
    }
  }
`;

export const GET_FILTERED_PLACES = gql`
  query FilteredPlaces($neighborhood: [String], $minRating: Float, $featureIds: [ID!]) {
    filteredPlaces(neighborhood: $neighborhood, minRating: $minRating, featureIds: $featureIds) {
      places {
        id
        type
        geometry {
          type
          coordinates
        }
        properties {
          id
          name
          description
          address
          image
          instagram
          averageRating
          ratingCount
          favoriteCount
          isFavorite
          ownRating
          openingHours {
            day
            hours
          }
          googleId
          neighborhood
          shortlistIds
        }
      }
      total
    }
  }
`;

export const GET_AVAILABLE_NEIGHBORHOODS = gql`
  query AvailableNeighborhoods {
    availableNeighborhoods {
      neighborhoods
      total
    }
  }
`;

export const GET_FEATURE_GROUPS = gql`
  query FeatureGroups {
    featureGroups {
      id
      label
      features {
        id
        label
      }
    }
  }
`;

export const GET_NEIGHBORHOOD_SHORTLISTS = gql`
  query NeighborhoodShortlists($neighborhood: String!) {
    neighborhoodShortlists(neighborhood: $neighborhood) {
      id
      featureIds
      places {
        id
        type
        geometry {
          type
          coordinates
        }
        properties {
          id
          name
          description
          address
          image
          instagram
          averageRating
          ratingCount
          favoriteCount
          isFavorite
          ownRating
          openingHours {
            day
            hours
          }
          googleId
          neighborhood
          shortlistIds
        }
      }
      total
    }
  }
`;

// Every Place of one Collection, with its hours and Features
export const GET_COLLECTION = gql`
  query Collection($ortsteil: ID!, $theme: ID!) {
    collection(ortsteil: $ortsteil, theme: $theme) {
      places {
        id
        geometry {
          type
          coordinates
        }
        properties {
          id
          name
          description
          address
          image
          averageRating
          ratingCount
          isFavorite
          openingHours {
            day
            hours
          }
          features {
            id
            label
          }
        }
      }
    }
  }
`;

// Up to four Places near one, chosen and put in order by the server
export const GET_NEARBY_PLACES = gql`
  query NearbyPlaces($placeId: ID!) {
    nearbyPlaces(placeId: $placeId) {
      id
      type
      geometry {
        type
        coordinates
      }
      properties {
        id
        name
        description
        address
        image
        instagram
        averageRating
        ratingCount
        favoriteCount
        isFavorite
        ownRating
        openingHours {
          day
          hours
        }
        googleId
        neighborhood
        shortlistIds
      }
    }
  }
`;

// How many Places each of the 28 Collections has, published or not
export const GET_COLLECTION_TOTALS = gql`
  query CollectionTotals {
    collections {
      ortsteil {
        id
      }
      theme
      total
    }
  }
`;

// Every Place's name, for matching a name against the map
export const PLACE_NAMES = gql`
  query PlaceNames {
    places {
      places {
        id
        properties {
          id
          name
        }
      }
    }
  }
`;

export const GET_FILTERED_PLACE_IDS = gql`
  query FilteredPlaceIds($neighborhood: [String], $minRating: Float, $featureIds: [ID!]) {
    filteredPlaces(neighborhood: $neighborhood, minRating: $minRating, featureIds: $featureIds) {
      places {
        id
      }
    }
  }
`;

export const GET_FILTERED_PLACES_COUNT = gql`
  query FilteredPlacesCount($neighborhood: [String], $minRating: Float, $featureIds: [ID!]) {
    filteredPlaces(neighborhood: $neighborhood, minRating: $minRating, featureIds: $featureIds) {
      total
    }
  }
`;
