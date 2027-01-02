import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
export type Maybe<T> = T | null;
export type InputMaybe<T> = Maybe<T>;
export type Exact<T extends Record<string, unknown>> = { [K in keyof T]: T[K] };
export type MakeOptional<T, K extends keyof T> = Omit<T, K> & { [SubKey in K]?: Maybe<T[SubKey]> };
export type MakeMaybe<T, K extends keyof T> = Omit<T, K> & { [SubKey in K]: Maybe<T[SubKey]> };
export type MakeEmpty<T extends Record<string, unknown>, K extends keyof T> = Partial<Record<K, never>>;
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
const defaultOptions = {} as const;
/** All built-in and custom scalars, mapped to their actual values */
export interface Scalars {
  ID: { input: string; output: string; }
  String: { input: string; output: string; }
  Boolean: { input: boolean; output: boolean; }
  Int: { input: number; output: number; }
  Float: { input: number; output: number; }
  DateTime: { input: any; output: any; }
  JSON: { input: any; output: any; }
}

export interface AddRatingResponse {
  __typename?: 'AddRatingResponse';
  averageRating: Scalars['Float']['output'];
  ratingCount: Scalars['Int']['output'];
  reviewId: Scalars['String']['output'];
  userRating: Scalars['Int']['output'];
}

export interface AddTextReviewResponse {
  __typename?: 'AddTextReviewResponse';
  reviewId: Scalars['String']['output'];
  text: Scalars['String']['output'];
}

export interface AdditionalInfoTagsResponse {
  __typename?: 'AdditionalInfoTagsResponse';
  tags: Array<Scalars['String']['output']>;
}

export interface Article {
  __typename?: 'Article';
  author?: Maybe<Scalars['String']['output']>;
  cafeReferences?: Maybe<Scalars['JSON']['output']>;
  content: Scalars['String']['output'];
  coverImage?: Maybe<UploadFile>;
  createdAt?: Maybe<Scalars['DateTime']['output']>;
  description: Scalars['String']['output'];
  documentId: Scalars['ID']['output'];
  featured?: Maybe<Scalars['Boolean']['output']>;
  gallery?: Maybe<UploadFile[]>;
  publishedAt?: Maybe<Scalars['DateTime']['output']>;
  seo?: Maybe<ComponentSharedSeo>;
  slug: Scalars['String']['output'];
  tags?: Maybe<Array<Maybe<Scalars['String']['output']>>>;
  title: Scalars['String']['output'];
  updatedAt?: Maybe<Scalars['DateTime']['output']>;
  viewCount?: Maybe<Scalars['Int']['output']>;
}

export interface ArticleFiltersInput {
  and?: InputMaybe<Array<InputMaybe<ArticleFiltersInput>>>;
  author?: InputMaybe<StringFilterInput>;
  createdAt?: InputMaybe<StringFilterInput>;
  description?: InputMaybe<StringFilterInput>;
  documentId?: InputMaybe<IDFilterInput>;
  featured?: InputMaybe<BooleanFilterInput>;
  not?: InputMaybe<ArticleFiltersInput>;
  or?: InputMaybe<Array<InputMaybe<ArticleFiltersInput>>>;
  publishedAt?: InputMaybe<StringFilterInput>;
  slug?: InputMaybe<StringFilterInput>;
  title?: InputMaybe<StringFilterInput>;
  updatedAt?: InputMaybe<StringFilterInput>;
  viewCount?: InputMaybe<IntFilterInput>;
}

export interface AuthPayload {
  __typename?: 'AuthPayload';
  emailChanged?: Maybe<Scalars['Boolean']['output']>;
  isFirstLogin?: Maybe<Scalars['Boolean']['output']>;
  user: User;
}

export interface AvailableNeighborhoodsResponse {
  __typename?: 'AvailableNeighborhoodsResponse';
  neighborhoods: Array<Scalars['String']['output']>;
  total: Scalars['Int']['output'];
}

export interface BooleanFilterInput {
  eq?: InputMaybe<Scalars['Boolean']['input']>;
  ne?: InputMaybe<Scalars['Boolean']['input']>;
}

/** Whether a Place is open for business, as Google reports it. */
export enum BusinessStatus {
  CLOSED_PERMANENTLY = 'CLOSED_PERMANENTLY',
  CLOSED_TEMPORARILY = 'CLOSED_TEMPORARILY',
  OPERATIONAL = 'OPERATIONAL'
}

export enum Characteristic {
  affordablePrices = 'affordablePrices',
  deliciousFilterCoffee = 'deliciousFilterCoffee',
  freeWifi = 'freeWifi',
  friendlyStaff = 'friendlyStaff',
  outdoorSeating = 'outdoorSeating',
  petFriendly = 'petFriendly',
  pleasantAtmosphere = 'pleasantAtmosphere',
  yummyEats = 'yummyEats'
}

export interface CharacteristicCounts {
  __typename?: 'CharacteristicCounts';
  affordablePrices: CharacteristicData;
  deliciousFilterCoffee: CharacteristicData;
  freeWifi: CharacteristicData;
  friendlyStaff: CharacteristicData;
  outdoorSeating: CharacteristicData;
  petFriendly: CharacteristicData;
  pleasantAtmosphere: CharacteristicData;
  yummyEats: CharacteristicData;
}

export interface CharacteristicData {
  __typename?: 'CharacteristicData';
  count: Scalars['Int']['output'];
  pressed: Scalars['Boolean']['output'];
}

export interface ClaimGuestReviewsResponse {
  __typename?: 'ClaimGuestReviewsResponse';
  claimedCount: Scalars['Int']['output'];
  /**
   * Guest reviews left behind because the account already has a review for that
   * place. They stay anonymous rather than overwriting anything.
   */
  conflictedCount: Scalars['Int']['output'];
}

/** Every visible Place in one Ortsteil that suits a theme and has an Average rating of at least 4.0. */
export interface Collection {
  __typename?: 'Collection';
  /** All of them, in the order of filteredPlaces; with features. */
  places: Place[];
  total: Scalars['Int']['output'];
}

export interface CollectionSummary {
  __typename?: 'CollectionSummary';
  ortsteil: Ortsteil;
  theme: ShortlistId;
  /** As many as collection returns for them. */
  total: Scalars['Int']['output'];
}

export interface ComponentSharedSeo {
  __typename?: 'ComponentSharedSeo';
  canonicalURL?: Maybe<Scalars['String']['output']>;
  keywords?: Maybe<Scalars['String']['output']>;
  metaDescription?: Maybe<Scalars['String']['output']>;
  metaImage?: Maybe<UploadFile>;
  metaTitle?: Maybe<Scalars['String']['output']>;
}

export interface ContactForm {
  __typename?: 'ContactForm';
  email: Scalars['String']['output'];
  message: Scalars['String']['output'];
  name: Scalars['String']['output'];
}

export interface ContactFormResponse {
  __typename?: 'ContactFormResponse';
  name: Scalars['String']['output'];
  success: Scalars['Boolean']['output'];
}

export interface CoordinatesInput {
  lat: Scalars['Float']['input'];
  lng: Scalars['Float']['input'];
}

export interface DeleteReviewPhotoResult {
  __typename?: 'DeleteReviewPhotoResult';
  /** The numbers of the Photos still there, ascending. */
  photoNumbers: Array<Scalars['Int']['output']>;
  reviewId: Scalars['ID']['output'];
}

export interface DeleteReviewResult {
  __typename?: 'DeleteReviewResult';
  averageRating: Scalars['Float']['output'];
  ratingCount: Scalars['Int']['output'];
  reviewId: Scalars['ID']['output'];
}

export interface FavoritePlace {
  __typename?: 'FavoritePlace';
  address: Scalars['String']['output'];
  averageRating?: Maybe<Scalars['Float']['output']>;
  googleId?: Maybe<Scalars['String']['output']>;
  id: Scalars['ID']['output'];
  image: Scalars['String']['output'];
  instagram: Scalars['String']['output'];
  isFavorite: Scalars['Boolean']['output'];
  name: Scalars['String']['output'];
  neighborhood?: Maybe<Scalars['String']['output']>;
}

export interface FavoritePlacesResponse {
  __typename?: 'FavoritePlacesResponse';
  places: FavoritePlace[];
  total: Scalars['Int']['output'];
}

/** One choice offered in Filters. A Place has it when it has any of its Amenities. */
export interface Feature {
  __typename?: 'Feature';
  id: Scalars['ID']['output'];
  label: Scalars['String']['output'];
}

export interface FeatureGroup {
  __typename?: 'FeatureGroup';
  /** In display order. */
  features: Feature[];
  id: Scalars['ID']['output'];
  label: Scalars['String']['output'];
}

export interface Geometry {
  __typename?: 'Geometry';
  coordinates: Array<Scalars['Float']['output']>;
  type: Scalars['String']['output'];
}

/**
 * A Google Place ID candidate for a suggestion, from the free "IDs Only" Text
 * Search. existingPlaceId is set when a Place already carries this ID.
 */
export interface GoogleIdCandidate {
  __typename?: 'GoogleIdCandidate';
  existingPlaceId?: Maybe<Scalars['ID']['output']>;
  googleId: Scalars['String']['output'];
}

/**
 * Credentials issued once after a successful captcha check. The client stores both
 * values in localStorage; the raw secret is never returned again.
 */
export interface GuestIdentityPayload {
  __typename?: 'GuestIdentityPayload';
  guestId: Scalars['String']['output'];
  guestSecret: Scalars['String']['output'];
}

export interface IDFilterInput {
  eq?: InputMaybe<Scalars['ID']['input']>;
  in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  ne?: InputMaybe<Scalars['ID']['input']>;
  notIn?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
}

export interface IntFilterInput {
  eq?: InputMaybe<Scalars['Int']['input']>;
  gt?: InputMaybe<Scalars['Int']['input']>;
  gte?: InputMaybe<Scalars['Int']['input']>;
  in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  lt?: InputMaybe<Scalars['Int']['input']>;
  lte?: InputMaybe<Scalars['Int']['input']>;
  ne?: InputMaybe<Scalars['Int']['input']>;
  notIn?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
}

export interface LogoutResponse {
  __typename?: 'LogoutResponse';
  message: Scalars['String']['output'];
}

export interface Mutation {
  __typename?: 'Mutation';
  addRating: AddRatingResponse;
  addTextReview: AddTextReviewResponse;
  /** Attaches reviews left as a guest to the currently signed-in account. */
  claimGuestReviews: ClaimGuestReviewsResponse;
  confirmEmail: AuthPayload;
  contactForm: ContactFormResponse;
  /**
   * Issues a guest identity after a captcha check. This is the only place a guest
   * captcha is verified; every later guest action authenticates with the secret.
   */
  createGuestIdentity: GuestIdentityPayload;
  deleteAccount: SuccessResponse;
  deleteAvatar: SuccessResponse;
  /**
   * Deletes one photo of a Place suggestion, the suggester's or the admin's,
   * authorized only by the review link's token. The path must sit in this
   * suggestion's own ImageKit folder; a path already gone still succeeds, so a
   * retried delete is safe.
   */
  deletePlaceSuggestionPhoto: Scalars['Boolean']['output'];
  deleteReview: DeleteReviewResult;
  /**
   * Removes one Photo of the caller's own Review, by its number in
   * `Review.photoNumbers`. The other Photos keep their numbers. A Photo already
   * removed still succeeds, so a retry is safe.
   */
  deleteReviewPhoto: DeleteReviewPhotoResult;
  loginWithGoogle?: Maybe<AuthPayload>;
  logout?: Maybe<LogoutResponse>;
  /**
   * Publishes a Place suggestion as a new Place and emails the suggester. A
   * repeat call changes nothing and returns the outcome already decided; a bad
   * token fails like every admin operation (ADR 0002 in the frontend repo).
   */
  publishPlaceSuggestion: PlaceSuggestionOutcome;
  refreshToken: RefreshTokenResponse;
  registerUser: SuccessResponse;
  /** Rejects a Place suggestion. A repeat call changes nothing. */
  rejectPlaceSuggestion: PlaceSuggestionOutcome;
  reportInaccuracy: ReportInaccuracyResponse;
  requestPasswordReset: SuccessResponse;
  resendConfirmationEmail: SuccessResponse;
  resetPassword: SuccessResponse;
  setNewPassword: SuccessResponse;
  signInWithEmail: AuthPayload;
  /** Returns the id of the new suggestion. */
  submitPlaceSuggestion: Scalars['ID']['output'];
  toggleCharacteristic: SuccessResponse;
  toggleFavorite: Scalars['Boolean']['output'];
  updatePersonalData: SuccessResponse;
  uploadAvatar: UploadAvatarResponse;
  /**
   * Attaches one photo to a Place suggestion. Only the suggester, only while
   * `pending`, at most 10; Guests count towards the existing Guest photo limit.
   * Returns the new photo count.
   */
  uploadPlaceSuggestionPhoto: UploadPlaceSuggestionPhotoResponse;
  /**
   * Attaches one photo to a Place suggestion as the admin, authorized only by
   * the review link's token (ADR 0002 in the frontend repo) rather than
   * ownership. Same rules as uploadPlaceSuggestionPhoto (pending only, the same
   * shared 10-photo cap) but no rate limit. Returns the new photo's own path.
   */
  uploadPlaceSuggestionPhotoAsAdmin: Scalars['String']['output'];
  uploadReviewImage: UploadReviewImageResponse;
  validatePasswordResetToken: SuccessResponse;
}


export interface MutationaddRatingArgs {
  guestId?: InputMaybe<Scalars['String']['input']>;
  guestSecret?: InputMaybe<Scalars['String']['input']>;
  placeId: Scalars['ID']['input'];
  rating: Scalars['Float']['input'];
}


export interface MutationaddTextReviewArgs {
  guestId?: InputMaybe<Scalars['String']['input']>;
  guestSecret?: InputMaybe<Scalars['String']['input']>;
  placeId: Scalars['ID']['input'];
  text: Scalars['String']['input'];
}


export interface MutationclaimGuestReviewsArgs {
  guestId: Scalars['String']['input'];
  guestSecret: Scalars['String']['input'];
}


export interface MutationconfirmEmailArgs {
  email: Scalars['String']['input'];
  token: Scalars['String']['input'];
}


export interface MutationcontactFormArgs {
  captchaToken?: InputMaybe<Scalars['String']['input']>;
  email: Scalars['String']['input'];
  message: Scalars['String']['input'];
  name: Scalars['String']['input'];
}


export interface MutationcreateGuestIdentityArgs {
  captchaToken?: InputMaybe<Scalars['String']['input']>;
}


export interface MutationdeletePlaceSuggestionPhotoArgs {
  id: Scalars['ID']['input'];
  path: Scalars['String']['input'];
  token: Scalars['String']['input'];
}


export interface MutationdeleteReviewArgs {
  deleteOptions: Scalars['String']['input'];
  reviewId: Scalars['ID']['input'];
}


export interface MutationdeleteReviewPhotoArgs {
  photoNumber: Scalars['Int']['input'];
  reviewId: Scalars['ID']['input'];
}


export interface MutationloginWithGoogleArgs {
  code: Scalars['String']['input'];
}


export interface MutationpublishPlaceSuggestionArgs {
  id: Scalars['ID']['input'];
  input: PublishPlaceSuggestionInput;
  token: Scalars['String']['input'];
}


export interface MutationregisterUserArgs {
  captchaToken?: InputMaybe<Scalars['String']['input']>;
  displayName: Scalars['String']['input'];
  email: Scalars['String']['input'];
  password: Scalars['String']['input'];
}


export interface MutationrejectPlaceSuggestionArgs {
  id: Scalars['ID']['input'];
  token: Scalars['String']['input'];
}


export interface MutationreportInaccuracyArgs {
  captchaToken?: InputMaybe<Scalars['String']['input']>;
  message: Scalars['String']['input'];
  placeId: Scalars['String']['input'];
  placeName: Scalars['String']['input'];
}


export interface MutationrequestPasswordResetArgs {
  captchaToken?: InputMaybe<Scalars['String']['input']>;
  email: Scalars['String']['input'];
}


export interface MutationresendConfirmationEmailArgs {
  captchaToken?: InputMaybe<Scalars['String']['input']>;
  email: Scalars['String']['input'];
}


export interface MutationresetPasswordArgs {
  email: Scalars['String']['input'];
  newPassword: Scalars['String']['input'];
  token: Scalars['String']['input'];
}


export interface MutationsetNewPasswordArgs {
  newPassword: Scalars['String']['input'];
  oldPassword?: InputMaybe<Scalars['String']['input']>;
  userId: Scalars['ID']['input'];
}


export interface MutationsignInWithEmailArgs {
  email: Scalars['String']['input'];
  password: Scalars['String']['input'];
}


export interface MutationsubmitPlaceSuggestionArgs {
  guestId?: InputMaybe<Scalars['String']['input']>;
  guestSecret?: InputMaybe<Scalars['String']['input']>;
  input: PlaceSuggestionInput;
}


export interface MutationtoggleCharacteristicArgs {
  characteristic: Characteristic;
  guestId?: InputMaybe<Scalars['String']['input']>;
  guestSecret?: InputMaybe<Scalars['String']['input']>;
  placeId: Scalars['ID']['input'];
}


export interface MutationtoggleFavoriteArgs {
  placeId: Scalars['ID']['input'];
}


export interface MutationupdatePersonalDataArgs {
  displayName?: InputMaybe<Scalars['String']['input']>;
  email?: InputMaybe<Scalars['String']['input']>;
  userId: Scalars['ID']['input'];
}


export interface MutationuploadAvatarArgs {
  fileBuffer: Scalars['String']['input'];
  fileName: Scalars['String']['input'];
  userId: Scalars['ID']['input'];
}


export interface MutationuploadPlaceSuggestionPhotoArgs {
  fileBuffer: Scalars['String']['input'];
  guestId?: InputMaybe<Scalars['String']['input']>;
  guestSecret?: InputMaybe<Scalars['String']['input']>;
  suggestionId: Scalars['ID']['input'];
}


export interface MutationuploadPlaceSuggestionPhotoAsAdminArgs {
  fileBuffer: Scalars['String']['input'];
  id: Scalars['ID']['input'];
  token: Scalars['String']['input'];
}


export interface MutationuploadReviewImageArgs {
  fileBuffer: Scalars['String']['input'];
  guestId?: InputMaybe<Scalars['String']['input']>;
  guestSecret?: InputMaybe<Scalars['String']['input']>;
  reviewId: Scalars['ID']['input'];
}


export interface MutationvalidatePasswordResetTokenArgs {
  email: Scalars['String']['input'];
  token: Scalars['String']['input'];
}

export interface OpeningHour {
  __typename?: 'OpeningHour';
  day: Scalars['String']['output'];
  hours: Scalars['String']['output'];
}

/** One of the seven Ortsteile we have boundaries for, e.g. Kreuzberg. Smaller than a Neighborhood. */
export interface Ortsteil {
  __typename?: 'Ortsteil';
  /** Also its slug, e.g. prenzlauer-berg. */
  id: Scalars['ID']['output'];
  name: Scalars['String']['output'];
  /** The Neighborhood it is part of. */
  neighborhood: Scalars['String']['output'];
}

export interface PaginationArg {
  limit?: InputMaybe<Scalars['Int']['input']>;
  page?: InputMaybe<Scalars['Int']['input']>;
  pageSize?: InputMaybe<Scalars['Int']['input']>;
  start?: InputMaybe<Scalars['Int']['input']>;
}

export interface Place {
  __typename?: 'Place';
  geometry: Geometry;
  id: Scalars['ID']['output'];
  properties: PlaceProperties;
  type: Scalars['String']['output'];
}

export interface PlaceProperties {
  __typename?: 'PlaceProperties';
  additionalInfo?: Maybe<Scalars['JSON']['output']>;
  address: Scalars['String']['output'];
  averageRating?: Maybe<Scalars['Float']['output']>;
  /** OPERATIONAL when no status is stored. Filled by place only, null elsewhere: lists leave closed Places out. */
  businessStatus?: Maybe<BusinessStatus>;
  /** How many Reviews marked each Characteristic. Filled by place only, null elsewhere. */
  characteristicCounts?: Maybe<CharacteristicCounts>;
  description: Scalars['String']['output'];
  favoriteCount: Scalars['Int']['output'];
  /** The Place's Features, in catalogue order. Filled by place and collection only, null elsewhere. */
  features?: Maybe<Feature[]>;
  googleId?: Maybe<Scalars['String']['output']>;
  id: Scalars['ID']['output'];
  image: Scalars['String']['output'];
  images?: Maybe<Array<Scalars['String']['output']>>;
  instagram: Scalars['String']['output'];
  isFavorite: Scalars['Boolean']['output'];
  name: Scalars['String']['output'];
  neighborhood?: Maybe<Scalars['String']['output']>;
  /** Weekly, as stored; empty when the Place has none. */
  openingHours?: Maybe<OpeningHour[]>;
  /** The Ortsteil the Place's coordinates are in, null outside the seven. Filled by place only, null elsewhere. */
  ortsteil?: Maybe<Ortsteil>;
  /** The Characteristics the caller marked in their own Review. Filled by filteredPlaces, neighborhoodShortlists, collection and nearbyPlaces only, null elsewhere. */
  ownCharacteristics?: Maybe<Characteristic[]>;
  /** The caller's own Rating (User or Guest). Filled by filteredPlaces, neighborhoodShortlists, collection and nearbyPlaces only, null elsewhere. */
  ownRating?: Maybe<Scalars['Int']['output']>;
  phone?: Maybe<Scalars['String']['output']>;
  ratingCount: Scalars['Int']['output'];
  /** The Shortlists whose Amenities the Place has, in Shortlist order; the Shortlists' Average rating threshold does not apply. Filled by places, filteredPlaces, neighborhoodShortlists, collection and nearbyPlaces only, empty elsewhere. */
  shortlistIds: ShortlistId[];
  website?: Maybe<Scalars['String']['output']>;
}

export interface PlaceReviews {
  __typename?: 'PlaceReviews';
  id: Scalars['ID']['output'];
  reviews: Review[];
}

export enum PlaceSuggester {
  guest = 'guest',
  user = 'user'
}

/** What the admin sees on the review page. Never carries the Guest's email. */
export interface PlaceSuggestionForReview {
  __typename?: 'PlaceSuggestionForReview';
  address: Scalars['String']['output'];
  description?: Maybe<Scalars['String']['output']>;
  id: Scalars['ID']['output'];
  instagram?: Maybe<Scalars['String']['output']>;
  name: Scalars['String']['output'];
  /** Paths of the photos sent with the suggestion. */
  photos: Array<Scalars['String']['output']>;
  /** Set once the suggestion is published. */
  publishedPlaceId?: Maybe<Scalars['ID']['output']>;
  /** Other pending suggestions with a similar name. */
  similarPending: SimilarPlaceSuggestion[];
  status: PlaceSuggestionStatus;
  suggestedBy: PlaceSuggester;
}

/**
 * Text is trimmed; a blank optional field counts as missing. Longer input fails
 * with BAD_USER_INPUT.
 */
export interface PlaceSuggestionInput {
  /** Required, at most 300 characters. */
  address: Scalars['String']['input'];
  /** At most 500 characters. */
  description?: InputMaybe<Scalars['String']['input']>;
  /**
   * Where to tell a Guest that their Place was added. Ignored for signed-in
   * Users, whose account email is used instead. At most 254 characters and must
   * look like an email.
   */
  email?: InputMaybe<Scalars['String']['input']>;
  /** At most 200 characters. */
  instagram?: InputMaybe<Scalars['String']['input']>;
  /** Required, at most 200 characters. */
  name: Scalars['String']['input'];
}

/** What Publish or Reject return: the outcome just decided, or, on a repeat call, the one already decided. */
export interface PlaceSuggestionOutcome {
  __typename?: 'PlaceSuggestionOutcome';
  /** Set once the suggestion is published. */
  publishedPlaceId?: Maybe<Scalars['ID']['output']>;
  status: PlaceSuggestionStatus;
}

export enum PlaceSuggestionStatus {
  pending = 'pending',
  published = 'published',
  rejected = 'rejected'
}

export interface PlacesResponse {
  __typename?: 'PlacesResponse';
  /**
   * Best rated first: by the Average rating pulled towards 4.5, the more so the
   * fewer Ratings there are, then Rating count, then name; Places without Ratings
   * last.
   */
  places: Place[];
  total: Scalars['Int']['output'];
}

/**
 * What Publish needs to complete the Place. Text is trimmed; a blank optional
 * field counts as missing.
 */
export interface PublishPlaceSuggestionInput {
  /** Required. */
  address: Scalars['String']['input'];
  /** Required, inside Berlin's bounding box (lat 52.33–52.68, lng 13.08–13.77). */
  coordinates: CoordinatesInput;
  description?: InputMaybe<Scalars['String']['input']>;
  /**
   * Fails Publish with DUPLICATE_GOOGLE_PLACE_ID if it already belongs to a
   * Place; the existing Place's id is the last word of the error message.
   */
  googlePlaceId?: InputMaybe<Scalars['String']['input']>;
  instagram?: InputMaybe<Scalars['String']['input']>;
  /** Required. */
  name: Scalars['String']['input'];
  /** Required, one of the twelve Berlin Neighborhoods, in the spelling Places use. */
  neighborhood: Scalars['String']['input'];
  phone?: InputMaybe<Scalars['String']['input']>;
  /**
   * Paths of the suggestion's photos to keep, in upload order; must belong to
   * this suggestion. The first becomes the Place's card image; the rest are
   * deleted.
   */
  photoPaths?: InputMaybe<Array<Scalars['String']['input']>>;
  website?: InputMaybe<Scalars['String']['input']>;
}

export interface Query {
  __typename?: 'Query';
  article?: Maybe<Article>;
  articles: Article[];
  availableAdditionalInfoTags: AdditionalInfoTagsResponse;
  availableNeighborhoods: AvailableNeighborhoodsResponse;
  /**
   * One Collection by its Ortsteil's id and its theme, a ShortlistId. An unknown
   * one of either is a BAD_USER_INPUT error.
   */
  collection: Collection;
  /**
   * How many Places each Collection has: every Ortsteil with every theme, those
   * without Places too. May be a few minutes old.
   */
  collections: CollectionSummary[];
  currentUser?: Maybe<User>;
  favoritePlaces: FavoritePlace[];
  /** Every Feature, by group, in display order. */
  featureGroups: FeatureGroup[];
  filteredPlaces: PlacesResponse;
  /**
   * Up to three Google Place ID candidates for a suggestion, free ("IDs Only"
   * Text Search). A bad token fails like every other admin operation.
   */
  findGoogleIdsForSuggestion: GoogleIdCandidate[];
  /**
   * Up to four visible Places within 3 km of this one with an Average rating of at
   * least 4.0, nearest first. Those that share a Shortlist theme with it are
   * chosen before the others. Works for a closed Place too; an unknown id is a
   * NOT_FOUND error.
   */
  nearbyPlaces: Place[];
  neighborhoodShortlists: Shortlist[];
  place: Place;
  placeReviews: PlaceReviews;
  /**
   * Opens a Place suggestion from the admin's review link. The token is the only
   * authorization; a wrong token and an unknown id fail the same way.
   */
  placeSuggestionForReview: PlaceSuggestionForReview;
  places: PlacesResponse;
  userReviewActivity: UserReviewActivity[];
}


export interface QueryarticleArgs {
  documentId: Scalars['ID']['input'];
}


export interface QueryarticlesArgs {
  filters?: InputMaybe<ArticleFiltersInput>;
  pagination?: InputMaybe<PaginationArg>;
  sort?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
}


export interface QuerycollectionArgs {
  ortsteil: Scalars['ID']['input'];
  theme: Scalars['ID']['input'];
}


export interface QueryfilteredPlacesArgs {
  additionalInfo?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  featureIds?: InputMaybe<Array<Scalars['ID']['input']>>;
  minRating?: InputMaybe<Scalars['Float']['input']>;
  neighborhood?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
}


export interface QueryfindGoogleIdsForSuggestionArgs {
  id: Scalars['ID']['input'];
  token: Scalars['String']['input'];
}


export interface QuerynearbyPlacesArgs {
  placeId: Scalars['ID']['input'];
}


export interface QueryneighborhoodShortlistsArgs {
  neighborhood: Scalars['String']['input'];
}


export interface QueryplaceArgs {
  placeId: Scalars['ID']['input'];
}


export interface QueryplaceReviewsArgs {
  placeId: Scalars['ID']['input'];
}


export interface QueryplaceSuggestionForReviewArgs {
  id: Scalars['ID']['input'];
  token: Scalars['String']['input'];
}


export interface QueryplacesArgs {
  limit?: InputMaybe<Scalars['Int']['input']>;
  offset?: InputMaybe<Scalars['Int']['input']>;
}

export interface RefreshTokenResponse {
  __typename?: 'RefreshTokenResponse';
  accessToken: Scalars['String']['output'];
  user: User;
}

export interface ReportInaccuracyResponse {
  __typename?: 'ReportInaccuracyResponse';
  placeName: Scalars['String']['output'];
  success: Scalars['Boolean']['output'];
}

export interface Review {
  __typename?: 'Review';
  characteristics?: Maybe<Characteristic[]>;
  createdAt: Scalars['String']['output'];
  id: Scalars['ID']['output'];
  isGoogleReview: Scalars['Boolean']['output'];
  isOwnReview: Scalars['Boolean']['output'];
  /**
   * The numbers of the Photos that are there, ascending. Photo N is the file
   * `image_N.jpg` in the Review's folder. May have gaps.
   */
  photoNumbers: Array<Scalars['Int']['output']>;
  placeId: Scalars['ID']['output'];
  /**
   * The highest number in `photoNumbers`, 0 when there are none. Kept for older
   * clients; use `photoNumbers`: a Photo below this number may have been removed.
   */
  reviewImages: Scalars['Int']['output'];
  text?: Maybe<Scalars['String']['output']>;
  userAvatar?: Maybe<Scalars['String']['output']>;
  /** Null for guest reviews, which have no account behind them. */
  userId?: Maybe<Scalars['ID']['output']>;
  userName: Scalars['String']['output'];
  userRating?: Maybe<Scalars['Float']['output']>;
}

export interface Shortlist {
  __typename?: 'Shortlist';
  /** Canonical Amenity names, for the map's Filters. */
  amenities: Array<Scalars['String']['output']>;
  /** The Shortlist as Feature ids, for the map's Filters. */
  featureIds: Array<Scalars['ID']['output']>;
  id: ShortlistId;
  /** The first 5 in the order of filteredPlaces. */
  places: Place[];
  /** All Places that qualify. */
  total: Scalars['Int']['output'];
}

export enum ShortlistId {
  breakfastBrunch = 'breakfastBrunch',
  dogFriendly = 'dogFriendly',
  outdoorSeating = 'outdoorSeating',
  work = 'work'
}

export interface SimilarPlaceSuggestion {
  __typename?: 'SimilarPlaceSuggestion';
  address: Scalars['String']['output'];
  id: Scalars['ID']['output'];
  name: Scalars['String']['output'];
}

export interface StringFilterInput {
  contains?: InputMaybe<Scalars['String']['input']>;
  endsWith?: InputMaybe<Scalars['String']['input']>;
  eq?: InputMaybe<Scalars['String']['input']>;
  in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  ne?: InputMaybe<Scalars['String']['input']>;
  notContains?: InputMaybe<Scalars['String']['input']>;
  notIn?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  startsWith?: InputMaybe<Scalars['String']['input']>;
}

export interface SuccessResponse {
  __typename?: 'SuccessResponse';
  pendingEmail?: Maybe<Scalars['String']['output']>;
  success: Scalars['Boolean']['output'];
}

export interface UploadAvatarResponse {
  __typename?: 'UploadAvatarResponse';
  avatarUrl?: Maybe<Scalars['String']['output']>;
  fileId?: Maybe<Scalars['String']['output']>;
  success: Scalars['Boolean']['output'];
}

export interface UploadFile {
  __typename?: 'UploadFile';
  alternativeText?: Maybe<Scalars['String']['output']>;
  formats?: Maybe<Scalars['JSON']['output']>;
  height?: Maybe<Scalars['Int']['output']>;
  mime?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  size?: Maybe<Scalars['Float']['output']>;
  url: Scalars['String']['output'];
  width?: Maybe<Scalars['Int']['output']>;
}

export interface UploadPlaceSuggestionPhotoResponse {
  __typename?: 'UploadPlaceSuggestionPhotoResponse';
  /** Number of photos stored for the suggestion after this upload. */
  photoCount: Scalars['Int']['output'];
}

export interface UploadReviewImageResponse {
  __typename?: 'UploadReviewImageResponse';
  /** The numbers of the Photos that are there after this upload, ascending. */
  photoNumbers: Array<Scalars['Int']['output']>;
  /** The number of the Photo just stored, the highest of the Review. */
  reviewImages: Scalars['Int']['output'];
}

export interface User {
  __typename?: 'User';
  avatar?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  displayName: Scalars['String']['output'];
  email: Scalars['String']['output'];
  id: Scalars['ID']['output'];
  isGoogleUserUserWithoutPassword: Scalars['Boolean']['output'];
  lastActive?: Maybe<Scalars['String']['output']>;
}

/** One of the caller's own Reviews, with what a list shows of its Place. */
export interface UserReviewActivity {
  __typename?: 'UserReviewActivity';
  /** The Place's Average rating, null without Ratings. */
  averageRating?: Maybe<Scalars['Float']['output']>;
  /** The Characteristics marked in this Review. */
  characteristics: Characteristic[];
  createdAt: Scalars['String']['output'];
  /** The Review's id, as `deleteReview` takes it. */
  id: Scalars['ID']['output'];
  /** The numbers of the Photos that are there, as in `Review.photoNumbers`. */
  photoNumbers: Array<Scalars['Int']['output']>;
  placeAddress: Scalars['String']['output'];
  placeId: Scalars['ID']['output'];
  /** Empty when the Place has none. */
  placeImage: Scalars['String']['output'];
  placeName: Scalars['String']['output'];
  placeNeighborhood?: Maybe<Scalars['String']['output']>;
  rating?: Maybe<Scalars['Int']['output']>;
  /** How many Ratings the Place has. */
  ratingCount: Scalars['Int']['output'];
  reviewText?: Maybe<Scalars['String']['output']>;
}

export type LoginWithGoogleMutationVariables = Exact<{
  code: Scalars['String']['input'];
}>;


export interface LoginWithGoogleMutation { __typename?: 'Mutation', loginWithGoogle?: { __typename?: 'AuthPayload', isFirstLogin?: boolean | null, user: { __typename?: 'User', id: string, displayName: string, email: string, avatar?: string | null, createdAt?: string | null, isGoogleUserUserWithoutPassword: boolean } } | null }

export type SignInWithEmailMutationVariables = Exact<{
  email: Scalars['String']['input'];
  password: Scalars['String']['input'];
}>;


export interface SignInWithEmailMutation { __typename?: 'Mutation', signInWithEmail: { __typename?: 'AuthPayload', user: { __typename?: 'User', id: string, displayName: string, email: string, avatar?: string | null, createdAt?: string | null, isGoogleUserUserWithoutPassword: boolean } } }

export type RegisterUserMutationVariables = Exact<{
  email: Scalars['String']['input'];
  displayName: Scalars['String']['input'];
  password: Scalars['String']['input'];
  captchaToken?: InputMaybe<Scalars['String']['input']>;
}>;


export interface RegisterUserMutation { __typename?: 'Mutation', registerUser: { __typename?: 'SuccessResponse', success: boolean } }

export type LogoutMutationVariables = Exact<Record<string, never>>;


export interface LogoutMutation { __typename?: 'Mutation', logout?: { __typename?: 'LogoutResponse', message: string } | null }

export type ConfirmEmailMutationVariables = Exact<{
  token: Scalars['String']['input'];
  email: Scalars['String']['input'];
}>;


export interface ConfirmEmailMutation { __typename?: 'Mutation', confirmEmail: { __typename?: 'AuthPayload', emailChanged?: boolean | null, user: { __typename?: 'User', id: string, displayName: string, email: string, avatar?: string | null, createdAt?: string | null, isGoogleUserUserWithoutPassword: boolean } } }

export type ResendConfirmationEmailMutationVariables = Exact<{
  email: Scalars['String']['input'];
  captchaToken?: InputMaybe<Scalars['String']['input']>;
}>;


export interface ResendConfirmationEmailMutation { __typename?: 'Mutation', resendConfirmationEmail: { __typename?: 'SuccessResponse', success: boolean } }

export type RequestPasswordResetMutationVariables = Exact<{
  email: Scalars['String']['input'];
  captchaToken?: InputMaybe<Scalars['String']['input']>;
}>;


export interface RequestPasswordResetMutation { __typename?: 'Mutation', requestPasswordReset: { __typename?: 'SuccessResponse', success: boolean } }

export type ValidatePasswordResetTokenMutationVariables = Exact<{
  email: Scalars['String']['input'];
  token: Scalars['String']['input'];
}>;


export interface ValidatePasswordResetTokenMutation { __typename?: 'Mutation', validatePasswordResetToken: { __typename?: 'SuccessResponse', success: boolean } }

export type ResetPasswordMutationVariables = Exact<{
  email: Scalars['String']['input'];
  token: Scalars['String']['input'];
  newPassword: Scalars['String']['input'];
}>;


export interface ResetPasswordMutation { __typename?: 'Mutation', resetPassword: { __typename?: 'SuccessResponse', success: boolean } }

export type CurrentUserQueryVariables = Exact<Record<string, never>>;


export interface CurrentUserQuery { __typename?: 'Query', currentUser?: { __typename?: 'User', id: string, displayName: string, email: string, avatar?: string | null, createdAt?: string | null, isGoogleUserUserWithoutPassword: boolean } | null }

export type ContactFormMutationVariables = Exact<{
  name: Scalars['String']['input'];
  email: Scalars['String']['input'];
  message: Scalars['String']['input'];
  captchaToken?: InputMaybe<Scalars['String']['input']>;
}>;


export interface ContactFormMutation { __typename?: 'Mutation', contactForm: { __typename?: 'ContactFormResponse', success: boolean, name: string } }

export type CreateGuestIdentityMutationVariables = Exact<{
  captchaToken?: InputMaybe<Scalars['String']['input']>;
}>;


export interface CreateGuestIdentityMutation { __typename?: 'Mutation', createGuestIdentity: { __typename?: 'GuestIdentityPayload', guestId: string, guestSecret: string } }

export type ClaimGuestReviewsMutationVariables = Exact<{
  guestId: Scalars['String']['input'];
  guestSecret: Scalars['String']['input'];
}>;


export interface ClaimGuestReviewsMutation { __typename?: 'Mutation', claimGuestReviews: { __typename?: 'ClaimGuestReviewsResponse', claimedCount: number, conflictedCount: number } }

export type GetArticlesQueryVariables = Exact<Record<string, never>>;


export interface GetArticlesQuery { __typename?: 'Query', articles: Array<{ __typename?: 'Article', documentId: string, title: string, slug: string, description: string, tags?: Array<string | null> | null, publishedAt?: any | null, coverImage?: { __typename?: 'UploadFile', url: string, formats?: any | null, width?: number | null, height?: number | null, alternativeText?: string | null } | null, gallery?: Array<{ __typename?: 'UploadFile', url: string, formats?: any | null, alternativeText?: string | null }> | null, seo?: { __typename?: 'ComponentSharedSeo', metaTitle?: string | null, metaDescription?: string | null, keywords?: string | null, canonicalURL?: string | null, metaImage?: { __typename?: 'UploadFile', url: string } | null } | null }> }

export type GetArticleQueryVariables = Exact<{
  slug: Scalars['String']['input'];
}>;


export interface GetArticleQuery { __typename?: 'Query', articles: Array<{ __typename?: 'Article', documentId: string, title: string, slug: string, description: string, content: string, author?: string | null, featured?: boolean | null, tags?: Array<string | null> | null, viewCount?: number | null, publishedAt?: any | null, createdAt?: any | null, updatedAt?: any | null, coverImage?: { __typename?: 'UploadFile', url: string, formats?: any | null, width?: number | null, height?: number | null, alternativeText?: string | null } | null, gallery?: Array<{ __typename?: 'UploadFile', url: string, formats?: any | null, alternativeText?: string | null, width?: number | null, height?: number | null }> | null, seo?: { __typename?: 'ComponentSharedSeo', metaTitle?: string | null, metaDescription?: string | null, canonicalURL?: string | null, metaImage?: { __typename?: 'UploadFile', url: string } | null } | null }> }

export type GetArticleLinksQueryVariables = Exact<{
  slugs: Array<InputMaybe<Scalars['String']['input']>> | InputMaybe<Scalars['String']['input']>;
}>;


export interface GetArticleLinksQuery { __typename?: 'Query', articles: Array<{ __typename?: 'Article', documentId: string, title: string, slug: string }> }

export type SubmitPlaceSuggestionMutationVariables = Exact<{
  input: PlaceSuggestionInput;
  guestId?: InputMaybe<Scalars['String']['input']>;
  guestSecret?: InputMaybe<Scalars['String']['input']>;
}>;


export interface SubmitPlaceSuggestionMutation { __typename?: 'Mutation', submitPlaceSuggestion: string }

export type UploadPlaceSuggestionPhotoMutationVariables = Exact<{
  suggestionId: Scalars['ID']['input'];
  fileBuffer: Scalars['String']['input'];
  guestId?: InputMaybe<Scalars['String']['input']>;
  guestSecret?: InputMaybe<Scalars['String']['input']>;
}>;


export interface UploadPlaceSuggestionPhotoMutation { __typename?: 'Mutation', uploadPlaceSuggestionPhoto: { __typename?: 'UploadPlaceSuggestionPhotoResponse', photoCount: number } }

export type PublishPlaceSuggestionMutationVariables = Exact<{
  id: Scalars['ID']['input'];
  token: Scalars['String']['input'];
  input: PublishPlaceSuggestionInput;
}>;


export interface PublishPlaceSuggestionMutation { __typename?: 'Mutation', publishPlaceSuggestion: { __typename?: 'PlaceSuggestionOutcome', status: PlaceSuggestionStatus, publishedPlaceId?: string | null } }

export type RejectPlaceSuggestionMutationVariables = Exact<{
  id: Scalars['ID']['input'];
  token: Scalars['String']['input'];
}>;


export interface RejectPlaceSuggestionMutation { __typename?: 'Mutation', rejectPlaceSuggestion: { __typename?: 'PlaceSuggestionOutcome', status: PlaceSuggestionStatus, publishedPlaceId?: string | null } }

export type UploadPlaceSuggestionPhotoAsAdminMutationVariables = Exact<{
  id: Scalars['ID']['input'];
  token: Scalars['String']['input'];
  fileBuffer: Scalars['String']['input'];
}>;


export interface UploadPlaceSuggestionPhotoAsAdminMutation { __typename?: 'Mutation', uploadPlaceSuggestionPhotoAsAdmin: string }

export type DeletePlaceSuggestionPhotoMutationVariables = Exact<{
  id: Scalars['ID']['input'];
  token: Scalars['String']['input'];
  path: Scalars['String']['input'];
}>;


export interface DeletePlaceSuggestionPhotoMutation { __typename?: 'Mutation', deletePlaceSuggestionPhoto: boolean }

export type PlaceSuggestionForReviewQueryVariables = Exact<{
  id: Scalars['ID']['input'];
  token: Scalars['String']['input'];
}>;


export interface PlaceSuggestionForReviewQuery { __typename?: 'Query', placeSuggestionForReview: { __typename?: 'PlaceSuggestionForReview', id: string, name: string, address: string, description?: string | null, instagram?: string | null, suggestedBy: PlaceSuggester, status: PlaceSuggestionStatus, publishedPlaceId?: string | null, photos: string[], similarPending: Array<{ __typename?: 'SimilarPlaceSuggestion', id: string, name: string, address: string }> } }

export type FindGoogleIdsForSuggestionQueryVariables = Exact<{
  id: Scalars['ID']['input'];
  token: Scalars['String']['input'];
}>;


export interface FindGoogleIdsForSuggestionQuery { __typename?: 'Query', findGoogleIdsForSuggestion: Array<{ __typename?: 'GoogleIdCandidate', googleId: string, existingPlaceId?: string | null }> }

export type ToggleFavoriteMutationVariables = Exact<{
  placeId: Scalars['ID']['input'];
}>;


export interface ToggleFavoriteMutation { __typename?: 'Mutation', toggleFavorite: boolean }

export type ToggleCharacteristicMutationVariables = Exact<{
  placeId: Scalars['ID']['input'];
  characteristic: Characteristic;
  guestId?: InputMaybe<Scalars['String']['input']>;
  guestSecret?: InputMaybe<Scalars['String']['input']>;
}>;


export interface ToggleCharacteristicMutation { __typename?: 'Mutation', toggleCharacteristic: { __typename?: 'SuccessResponse', success: boolean } }

export type GetPlacesQueryVariables = Exact<{
  limit?: InputMaybe<Scalars['Int']['input']>;
  offset?: InputMaybe<Scalars['Int']['input']>;
}>;


export interface GetPlacesQuery { __typename?: 'Query', places: { __typename?: 'PlacesResponse', total: number, places: Array<{ __typename?: 'Place', id: string, type: string, geometry: { __typename?: 'Geometry', type: string, coordinates: number[] }, properties: { __typename?: 'PlaceProperties', id: string, name: string, description: string, address: string, image: string, instagram: string, averageRating?: number | null, ratingCount: number, isFavorite: boolean, neighborhood?: string | null, googleId?: string | null, shortlistIds: ShortlistId[], openingHours?: Array<{ __typename?: 'OpeningHour', day: string, hours: string }> | null } }> } }

export type GetFavoritePlacesQueryVariables = Exact<Record<string, never>>;


export interface GetFavoritePlacesQuery { __typename?: 'Query', favoritePlaces: Array<{ __typename?: 'FavoritePlace', id: string, name: string, address: string, image: string, instagram: string, averageRating?: number | null, isFavorite: boolean, neighborhood?: string | null, googleId?: string | null }> }

export type PlaceQueryVariables = Exact<{
  placeId: Scalars['ID']['input'];
}>;


export interface PlaceQuery { __typename?: 'Query', place: { __typename?: 'Place', id: string, geometry: { __typename?: 'Geometry', type: string, coordinates: number[] }, properties: { __typename?: 'PlaceProperties', id: string, name: string, description: string, address: string, images?: string[] | null, instagram: string, averageRating?: number | null, isFavorite: boolean, neighborhood?: string | null, ratingCount: number, googleId?: string | null, businessStatus?: BusinessStatus | null, additionalInfo?: any | null, phone?: string | null, website?: string | null, ortsteil?: { __typename?: 'Ortsteil', id: string } | null, openingHours?: Array<{ __typename?: 'OpeningHour', day: string, hours: string }> | null, features?: Array<{ __typename?: 'Feature', id: string, label: string }> | null, characteristicCounts?: { __typename?: 'CharacteristicCounts', deliciousFilterCoffee: { __typename?: 'CharacteristicData', pressed: boolean, count: number }, pleasantAtmosphere: { __typename?: 'CharacteristicData', pressed: boolean, count: number }, friendlyStaff: { __typename?: 'CharacteristicData', pressed: boolean, count: number }, freeWifi: { __typename?: 'CharacteristicData', pressed: boolean, count: number }, yummyEats: { __typename?: 'CharacteristicData', pressed: boolean, count: number }, affordablePrices: { __typename?: 'CharacteristicData', pressed: boolean, count: number }, petFriendly: { __typename?: 'CharacteristicData', pressed: boolean, count: number }, outdoorSeating: { __typename?: 'CharacteristicData', pressed: boolean, count: number } } | null } } }

export type FilteredPlacesQueryVariables = Exact<{
  neighborhood?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>> | InputMaybe<Scalars['String']['input']>>;
  minRating?: InputMaybe<Scalars['Float']['input']>;
  featureIds?: InputMaybe<Array<Scalars['ID']['input']> | Scalars['ID']['input']>;
}>;


export interface FilteredPlacesQuery { __typename?: 'Query', filteredPlaces: { __typename?: 'PlacesResponse', total: number, places: Array<{ __typename?: 'Place', id: string, type: string, geometry: { __typename?: 'Geometry', type: string, coordinates: number[] }, properties: { __typename?: 'PlaceProperties', id: string, name: string, description: string, address: string, image: string, instagram: string, averageRating?: number | null, ratingCount: number, favoriteCount: number, isFavorite: boolean, ownRating?: number | null, googleId?: string | null, neighborhood?: string | null, shortlistIds: ShortlistId[], openingHours?: Array<{ __typename?: 'OpeningHour', day: string, hours: string }> | null } }> } }

export type AvailableNeighborhoodsQueryVariables = Exact<Record<string, never>>;


export interface AvailableNeighborhoodsQuery { __typename?: 'Query', availableNeighborhoods: { __typename?: 'AvailableNeighborhoodsResponse', neighborhoods: string[], total: number } }

export type FeatureGroupsQueryVariables = Exact<Record<string, never>>;


export interface FeatureGroupsQuery { __typename?: 'Query', featureGroups: Array<{ __typename?: 'FeatureGroup', id: string, label: string, features: Array<{ __typename?: 'Feature', id: string, label: string }> }> }

export type NeighborhoodShortlistsQueryVariables = Exact<{
  neighborhood: Scalars['String']['input'];
}>;


export interface NeighborhoodShortlistsQuery { __typename?: 'Query', neighborhoodShortlists: Array<{ __typename?: 'Shortlist', id: ShortlistId, featureIds: string[], total: number, places: Array<{ __typename?: 'Place', id: string, type: string, geometry: { __typename?: 'Geometry', type: string, coordinates: number[] }, properties: { __typename?: 'PlaceProperties', id: string, name: string, description: string, address: string, image: string, instagram: string, averageRating?: number | null, ratingCount: number, favoriteCount: number, isFavorite: boolean, ownRating?: number | null, googleId?: string | null, neighborhood?: string | null, shortlistIds: ShortlistId[], openingHours?: Array<{ __typename?: 'OpeningHour', day: string, hours: string }> | null } }> }> }

export type CollectionQueryVariables = Exact<{
  ortsteil: Scalars['ID']['input'];
  theme: Scalars['ID']['input'];
}>;


export interface CollectionQuery { __typename?: 'Query', collection: { __typename?: 'Collection', places: Array<{ __typename?: 'Place', id: string, geometry: { __typename?: 'Geometry', type: string, coordinates: number[] }, properties: { __typename?: 'PlaceProperties', id: string, name: string, description: string, address: string, image: string, averageRating?: number | null, ratingCount: number, isFavorite: boolean, openingHours?: Array<{ __typename?: 'OpeningHour', day: string, hours: string }> | null, features?: Array<{ __typename?: 'Feature', id: string, label: string }> | null } }> } }

export type NearbyPlacesQueryVariables = Exact<{
  placeId: Scalars['ID']['input'];
}>;


export interface NearbyPlacesQuery { __typename?: 'Query', nearbyPlaces: Array<{ __typename?: 'Place', id: string, type: string, geometry: { __typename?: 'Geometry', type: string, coordinates: number[] }, properties: { __typename?: 'PlaceProperties', id: string, name: string, description: string, address: string, image: string, instagram: string, averageRating?: number | null, ratingCount: number, favoriteCount: number, isFavorite: boolean, ownRating?: number | null, googleId?: string | null, neighborhood?: string | null, shortlistIds: ShortlistId[], openingHours?: Array<{ __typename?: 'OpeningHour', day: string, hours: string }> | null } }> }

export type CollectionTotalsQueryVariables = Exact<Record<string, never>>;


export interface CollectionTotalsQuery { __typename?: 'Query', collections: Array<{ __typename?: 'CollectionSummary', theme: ShortlistId, total: number, ortsteil: { __typename?: 'Ortsteil', id: string } }> }

export type PlaceNamesQueryVariables = Exact<Record<string, never>>;


export interface PlaceNamesQuery { __typename?: 'Query', places: { __typename?: 'PlacesResponse', places: Array<{ __typename?: 'Place', id: string, properties: { __typename?: 'PlaceProperties', id: string, name: string } }> } }

export type FilteredPlaceIdsQueryVariables = Exact<{
  neighborhood?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>> | InputMaybe<Scalars['String']['input']>>;
  minRating?: InputMaybe<Scalars['Float']['input']>;
  featureIds?: InputMaybe<Array<Scalars['ID']['input']> | Scalars['ID']['input']>;
}>;


export interface FilteredPlaceIdsQuery { __typename?: 'Query', filteredPlaces: { __typename?: 'PlacesResponse', places: Array<{ __typename?: 'Place', id: string }> } }

export type FilteredPlacesCountQueryVariables = Exact<{
  neighborhood?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>> | InputMaybe<Scalars['String']['input']>>;
  minRating?: InputMaybe<Scalars['Float']['input']>;
  featureIds?: InputMaybe<Array<Scalars['ID']['input']> | Scalars['ID']['input']>;
}>;


export interface FilteredPlacesCountQuery { __typename?: 'Query', filteredPlaces: { __typename?: 'PlacesResponse', total: number } }

export type ReportInaccuracyMutationVariables = Exact<{
  placeId: Scalars['String']['input'];
  placeName: Scalars['String']['input'];
  message: Scalars['String']['input'];
  captchaToken?: InputMaybe<Scalars['String']['input']>;
}>;


export interface ReportInaccuracyMutation { __typename?: 'Mutation', reportInaccuracy: { __typename?: 'ReportInaccuracyResponse', success: boolean, placeName: string } }

export type AddRatingMutationVariables = Exact<{
  placeId: Scalars['ID']['input'];
  rating: Scalars['Float']['input'];
  guestId?: InputMaybe<Scalars['String']['input']>;
  guestSecret?: InputMaybe<Scalars['String']['input']>;
}>;


export interface AddRatingMutation { __typename?: 'Mutation', addRating: { __typename?: 'AddRatingResponse', averageRating: number, ratingCount: number, reviewId: string, userRating: number } }

export type AddTextReviewMutationVariables = Exact<{
  placeId: Scalars['ID']['input'];
  text: Scalars['String']['input'];
  guestId?: InputMaybe<Scalars['String']['input']>;
  guestSecret?: InputMaybe<Scalars['String']['input']>;
}>;


export interface AddTextReviewMutation { __typename?: 'Mutation', addTextReview: { __typename?: 'AddTextReviewResponse', reviewId: string, text: string } }

export type UploadReviewImageMutationVariables = Exact<{
  reviewId: Scalars['ID']['input'];
  fileBuffer: Scalars['String']['input'];
  guestId?: InputMaybe<Scalars['String']['input']>;
  guestSecret?: InputMaybe<Scalars['String']['input']>;
}>;


export interface UploadReviewImageMutation { __typename?: 'Mutation', uploadReviewImage: { __typename?: 'UploadReviewImageResponse', photoNumbers: number[] } }

export type DeleteReviewPhotoMutationVariables = Exact<{
  reviewId: Scalars['ID']['input'];
  photoNumber: Scalars['Int']['input'];
}>;


export interface DeleteReviewPhotoMutation { __typename?: 'Mutation', deleteReviewPhoto: { __typename?: 'DeleteReviewPhotoResult', reviewId: string, photoNumbers: number[] } }

export type DeleteReviewMutationVariables = Exact<{
  reviewId: Scalars['ID']['input'];
  deleteOptions: Scalars['String']['input'];
}>;


export interface DeleteReviewMutation { __typename?: 'Mutation', deleteReview: { __typename?: 'DeleteReviewResult', reviewId: string, averageRating: number, ratingCount: number } }

export type PlaceReviewsQueryVariables = Exact<{
  placeId: Scalars['ID']['input'];
}>;


export interface PlaceReviewsQuery { __typename?: 'Query', placeReviews: { __typename?: 'PlaceReviews', id: string, reviews: Array<{ __typename?: 'Review', id: string, text?: string | null, userId?: string | null, userName: string, userAvatar?: string | null, createdAt: string, userRating?: number | null, characteristics?: Characteristic[] | null, isOwnReview: boolean, photoNumbers: number[], isGoogleReview: boolean }> } }

export type UserReviewActivityQueryVariables = Exact<Record<string, never>>;


export interface UserReviewActivityQuery { __typename?: 'Query', userReviewActivity: Array<{ __typename?: 'UserReviewActivity', id: string, photoNumbers: number[], characteristics: Characteristic[], createdAt: string, placeId: string, placeName: string, placeAddress: string, placeImage: string, userRating?: number | null, text?: string | null }> }

export type UpdatePersonalDataMutationVariables = Exact<{
  userId: Scalars['ID']['input'];
  displayName?: InputMaybe<Scalars['String']['input']>;
  email?: InputMaybe<Scalars['String']['input']>;
}>;


export interface UpdatePersonalDataMutation { __typename?: 'Mutation', updatePersonalData: { __typename?: 'SuccessResponse', success: boolean, pendingEmail?: string | null } }

export type SetNewPasswordMutationVariables = Exact<{
  userId: Scalars['ID']['input'];
  oldPassword?: InputMaybe<Scalars['String']['input']>;
  newPassword: Scalars['String']['input'];
}>;


export interface SetNewPasswordMutation { __typename?: 'Mutation', setNewPassword: { __typename?: 'SuccessResponse', success: boolean } }

export type UploadAvatarMutationVariables = Exact<{
  userId: Scalars['ID']['input'];
  fileBuffer: Scalars['String']['input'];
  fileName: Scalars['String']['input'];
}>;


export interface UploadAvatarMutation { __typename?: 'Mutation', uploadAvatar: { __typename?: 'UploadAvatarResponse', success: boolean, fileId?: string | null, avatarUrl?: string | null } }

export type DeleteAvatarMutationVariables = Exact<Record<string, never>>;


export interface DeleteAvatarMutation { __typename?: 'Mutation', deleteAvatar: { __typename?: 'SuccessResponse', success: boolean } }

export type DeleteAccountMutationVariables = Exact<Record<string, never>>;


export interface DeleteAccountMutation { __typename?: 'Mutation', deleteAccount: { __typename?: 'SuccessResponse', success: boolean } }


export const LoginWithGoogleDocument = gql`
    mutation LoginWithGoogle($code: String!) {
  loginWithGoogle(code: $code) {
    user {
      id
      displayName
      email
      avatar
      createdAt
      isGoogleUserUserWithoutPassword
    }
    isFirstLogin
  }
}
    `;
export type LoginWithGoogleMutationFn = Apollo.MutationFunction<LoginWithGoogleMutation, LoginWithGoogleMutationVariables>;

/**
 * __useLoginWithGoogleMutation__
 *
 * To run a mutation, you first call `useLoginWithGoogleMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useLoginWithGoogleMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [loginWithGoogleMutation, { data, loading, error }] = useLoginWithGoogleMutation({
 *   variables: {
 *      code: // value for 'code'
 *   },
 * });
 */
export function useLoginWithGoogleMutation(baseOptions?: Apollo.MutationHookOptions<LoginWithGoogleMutation, LoginWithGoogleMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<LoginWithGoogleMutation, LoginWithGoogleMutationVariables>(LoginWithGoogleDocument, options);
      }
export type LoginWithGoogleMutationHookResult = ReturnType<typeof useLoginWithGoogleMutation>;
export type LoginWithGoogleMutationResult = Apollo.MutationResult<LoginWithGoogleMutation>;
export type LoginWithGoogleMutationOptions = Apollo.BaseMutationOptions<LoginWithGoogleMutation, LoginWithGoogleMutationVariables>;
export const SignInWithEmailDocument = gql`
    mutation SignInWithEmail($email: String!, $password: String!) {
  signInWithEmail(email: $email, password: $password) {
    user {
      id
      displayName
      email
      avatar
      createdAt
      isGoogleUserUserWithoutPassword
    }
  }
}
    `;
export type SignInWithEmailMutationFn = Apollo.MutationFunction<SignInWithEmailMutation, SignInWithEmailMutationVariables>;

/**
 * __useSignInWithEmailMutation__
 *
 * To run a mutation, you first call `useSignInWithEmailMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useSignInWithEmailMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [signInWithEmailMutation, { data, loading, error }] = useSignInWithEmailMutation({
 *   variables: {
 *      email: // value for 'email'
 *      password: // value for 'password'
 *   },
 * });
 */
export function useSignInWithEmailMutation(baseOptions?: Apollo.MutationHookOptions<SignInWithEmailMutation, SignInWithEmailMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<SignInWithEmailMutation, SignInWithEmailMutationVariables>(SignInWithEmailDocument, options);
      }
export type SignInWithEmailMutationHookResult = ReturnType<typeof useSignInWithEmailMutation>;
export type SignInWithEmailMutationResult = Apollo.MutationResult<SignInWithEmailMutation>;
export type SignInWithEmailMutationOptions = Apollo.BaseMutationOptions<SignInWithEmailMutation, SignInWithEmailMutationVariables>;
export const RegisterUserDocument = gql`
    mutation RegisterUser($email: String!, $displayName: String!, $password: String!, $captchaToken: String) {
  registerUser(
    email: $email
    displayName: $displayName
    password: $password
    captchaToken: $captchaToken
  ) {
    success
  }
}
    `;
export type RegisterUserMutationFn = Apollo.MutationFunction<RegisterUserMutation, RegisterUserMutationVariables>;

/**
 * __useRegisterUserMutation__
 *
 * To run a mutation, you first call `useRegisterUserMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useRegisterUserMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [registerUserMutation, { data, loading, error }] = useRegisterUserMutation({
 *   variables: {
 *      email: // value for 'email'
 *      displayName: // value for 'displayName'
 *      password: // value for 'password'
 *      captchaToken: // value for 'captchaToken'
 *   },
 * });
 */
export function useRegisterUserMutation(baseOptions?: Apollo.MutationHookOptions<RegisterUserMutation, RegisterUserMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<RegisterUserMutation, RegisterUserMutationVariables>(RegisterUserDocument, options);
      }
export type RegisterUserMutationHookResult = ReturnType<typeof useRegisterUserMutation>;
export type RegisterUserMutationResult = Apollo.MutationResult<RegisterUserMutation>;
export type RegisterUserMutationOptions = Apollo.BaseMutationOptions<RegisterUserMutation, RegisterUserMutationVariables>;
export const LogoutDocument = gql`
    mutation Logout {
  logout {
    message
  }
}
    `;
export type LogoutMutationFn = Apollo.MutationFunction<LogoutMutation, LogoutMutationVariables>;

/**
 * __useLogoutMutation__
 *
 * To run a mutation, you first call `useLogoutMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useLogoutMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [logoutMutation, { data, loading, error }] = useLogoutMutation({
 *   variables: {
 *   },
 * });
 */
export function useLogoutMutation(baseOptions?: Apollo.MutationHookOptions<LogoutMutation, LogoutMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<LogoutMutation, LogoutMutationVariables>(LogoutDocument, options);
      }
export type LogoutMutationHookResult = ReturnType<typeof useLogoutMutation>;
export type LogoutMutationResult = Apollo.MutationResult<LogoutMutation>;
export type LogoutMutationOptions = Apollo.BaseMutationOptions<LogoutMutation, LogoutMutationVariables>;
export const ConfirmEmailDocument = gql`
    mutation ConfirmEmail($token: String!, $email: String!) {
  confirmEmail(token: $token, email: $email) {
    user {
      id
      displayName
      email
      avatar
      createdAt
      isGoogleUserUserWithoutPassword
    }
    emailChanged
  }
}
    `;
export type ConfirmEmailMutationFn = Apollo.MutationFunction<ConfirmEmailMutation, ConfirmEmailMutationVariables>;

/**
 * __useConfirmEmailMutation__
 *
 * To run a mutation, you first call `useConfirmEmailMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useConfirmEmailMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [confirmEmailMutation, { data, loading, error }] = useConfirmEmailMutation({
 *   variables: {
 *      token: // value for 'token'
 *      email: // value for 'email'
 *   },
 * });
 */
export function useConfirmEmailMutation(baseOptions?: Apollo.MutationHookOptions<ConfirmEmailMutation, ConfirmEmailMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<ConfirmEmailMutation, ConfirmEmailMutationVariables>(ConfirmEmailDocument, options);
      }
export type ConfirmEmailMutationHookResult = ReturnType<typeof useConfirmEmailMutation>;
export type ConfirmEmailMutationResult = Apollo.MutationResult<ConfirmEmailMutation>;
export type ConfirmEmailMutationOptions = Apollo.BaseMutationOptions<ConfirmEmailMutation, ConfirmEmailMutationVariables>;
export const ResendConfirmationEmailDocument = gql`
    mutation ResendConfirmationEmail($email: String!, $captchaToken: String) {
  resendConfirmationEmail(email: $email, captchaToken: $captchaToken) {
    success
  }
}
    `;
export type ResendConfirmationEmailMutationFn = Apollo.MutationFunction<ResendConfirmationEmailMutation, ResendConfirmationEmailMutationVariables>;

/**
 * __useResendConfirmationEmailMutation__
 *
 * To run a mutation, you first call `useResendConfirmationEmailMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useResendConfirmationEmailMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [resendConfirmationEmailMutation, { data, loading, error }] = useResendConfirmationEmailMutation({
 *   variables: {
 *      email: // value for 'email'
 *      captchaToken: // value for 'captchaToken'
 *   },
 * });
 */
export function useResendConfirmationEmailMutation(baseOptions?: Apollo.MutationHookOptions<ResendConfirmationEmailMutation, ResendConfirmationEmailMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<ResendConfirmationEmailMutation, ResendConfirmationEmailMutationVariables>(ResendConfirmationEmailDocument, options);
      }
export type ResendConfirmationEmailMutationHookResult = ReturnType<typeof useResendConfirmationEmailMutation>;
export type ResendConfirmationEmailMutationResult = Apollo.MutationResult<ResendConfirmationEmailMutation>;
export type ResendConfirmationEmailMutationOptions = Apollo.BaseMutationOptions<ResendConfirmationEmailMutation, ResendConfirmationEmailMutationVariables>;
export const RequestPasswordResetDocument = gql`
    mutation RequestPasswordReset($email: String!, $captchaToken: String) {
  requestPasswordReset(email: $email, captchaToken: $captchaToken) {
    success
  }
}
    `;
export type RequestPasswordResetMutationFn = Apollo.MutationFunction<RequestPasswordResetMutation, RequestPasswordResetMutationVariables>;

/**
 * __useRequestPasswordResetMutation__
 *
 * To run a mutation, you first call `useRequestPasswordResetMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useRequestPasswordResetMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [requestPasswordResetMutation, { data, loading, error }] = useRequestPasswordResetMutation({
 *   variables: {
 *      email: // value for 'email'
 *      captchaToken: // value for 'captchaToken'
 *   },
 * });
 */
export function useRequestPasswordResetMutation(baseOptions?: Apollo.MutationHookOptions<RequestPasswordResetMutation, RequestPasswordResetMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<RequestPasswordResetMutation, RequestPasswordResetMutationVariables>(RequestPasswordResetDocument, options);
      }
export type RequestPasswordResetMutationHookResult = ReturnType<typeof useRequestPasswordResetMutation>;
export type RequestPasswordResetMutationResult = Apollo.MutationResult<RequestPasswordResetMutation>;
export type RequestPasswordResetMutationOptions = Apollo.BaseMutationOptions<RequestPasswordResetMutation, RequestPasswordResetMutationVariables>;
export const ValidatePasswordResetTokenDocument = gql`
    mutation ValidatePasswordResetToken($email: String!, $token: String!) {
  validatePasswordResetToken(email: $email, token: $token) {
    success
  }
}
    `;
export type ValidatePasswordResetTokenMutationFn = Apollo.MutationFunction<ValidatePasswordResetTokenMutation, ValidatePasswordResetTokenMutationVariables>;

/**
 * __useValidatePasswordResetTokenMutation__
 *
 * To run a mutation, you first call `useValidatePasswordResetTokenMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useValidatePasswordResetTokenMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [validatePasswordResetTokenMutation, { data, loading, error }] = useValidatePasswordResetTokenMutation({
 *   variables: {
 *      email: // value for 'email'
 *      token: // value for 'token'
 *   },
 * });
 */
export function useValidatePasswordResetTokenMutation(baseOptions?: Apollo.MutationHookOptions<ValidatePasswordResetTokenMutation, ValidatePasswordResetTokenMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<ValidatePasswordResetTokenMutation, ValidatePasswordResetTokenMutationVariables>(ValidatePasswordResetTokenDocument, options);
      }
export type ValidatePasswordResetTokenMutationHookResult = ReturnType<typeof useValidatePasswordResetTokenMutation>;
export type ValidatePasswordResetTokenMutationResult = Apollo.MutationResult<ValidatePasswordResetTokenMutation>;
export type ValidatePasswordResetTokenMutationOptions = Apollo.BaseMutationOptions<ValidatePasswordResetTokenMutation, ValidatePasswordResetTokenMutationVariables>;
export const ResetPasswordDocument = gql`
    mutation ResetPassword($email: String!, $token: String!, $newPassword: String!) {
  resetPassword(email: $email, token: $token, newPassword: $newPassword) {
    success
  }
}
    `;
export type ResetPasswordMutationFn = Apollo.MutationFunction<ResetPasswordMutation, ResetPasswordMutationVariables>;

/**
 * __useResetPasswordMutation__
 *
 * To run a mutation, you first call `useResetPasswordMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useResetPasswordMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [resetPasswordMutation, { data, loading, error }] = useResetPasswordMutation({
 *   variables: {
 *      email: // value for 'email'
 *      token: // value for 'token'
 *      newPassword: // value for 'newPassword'
 *   },
 * });
 */
export function useResetPasswordMutation(baseOptions?: Apollo.MutationHookOptions<ResetPasswordMutation, ResetPasswordMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<ResetPasswordMutation, ResetPasswordMutationVariables>(ResetPasswordDocument, options);
      }
export type ResetPasswordMutationHookResult = ReturnType<typeof useResetPasswordMutation>;
export type ResetPasswordMutationResult = Apollo.MutationResult<ResetPasswordMutation>;
export type ResetPasswordMutationOptions = Apollo.BaseMutationOptions<ResetPasswordMutation, ResetPasswordMutationVariables>;
export const CurrentUserDocument = gql`
    query CurrentUser {
  currentUser {
    id
    displayName
    email
    avatar
    createdAt
    isGoogleUserUserWithoutPassword
  }
}
    `;

/**
 * __useCurrentUserQuery__
 *
 * To run a query within a React component, call `useCurrentUserQuery` and pass it any options that fit your needs.
 * When your component renders, `useCurrentUserQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useCurrentUserQuery({
 *   variables: {
 *   },
 * });
 */
export function useCurrentUserQuery(baseOptions?: Apollo.QueryHookOptions<CurrentUserQuery, CurrentUserQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<CurrentUserQuery, CurrentUserQueryVariables>(CurrentUserDocument, options);
      }
export function useCurrentUserLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<CurrentUserQuery, CurrentUserQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<CurrentUserQuery, CurrentUserQueryVariables>(CurrentUserDocument, options);
        }
export function useCurrentUserSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<CurrentUserQuery, CurrentUserQueryVariables>) {
          const options = baseOptions === Apollo.skipToken ? baseOptions : {...defaultOptions, ...baseOptions}
          return Apollo.useSuspenseQuery<CurrentUserQuery, CurrentUserQueryVariables>(CurrentUserDocument, options);
        }
export type CurrentUserQueryHookResult = ReturnType<typeof useCurrentUserQuery>;
export type CurrentUserLazyQueryHookResult = ReturnType<typeof useCurrentUserLazyQuery>;
export type CurrentUserSuspenseQueryHookResult = ReturnType<typeof useCurrentUserSuspenseQuery>;
export type CurrentUserQueryResult = Apollo.QueryResult<CurrentUserQuery, CurrentUserQueryVariables>;
export const ContactFormDocument = gql`
    mutation ContactForm($name: String!, $email: String!, $message: String!, $captchaToken: String) {
  contactForm(
    name: $name
    email: $email
    message: $message
    captchaToken: $captchaToken
  ) {
    success
    name
  }
}
    `;
export type ContactFormMutationFn = Apollo.MutationFunction<ContactFormMutation, ContactFormMutationVariables>;

/**
 * __useContactFormMutation__
 *
 * To run a mutation, you first call `useContactFormMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useContactFormMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [contactFormMutation, { data, loading, error }] = useContactFormMutation({
 *   variables: {
 *      name: // value for 'name'
 *      email: // value for 'email'
 *      message: // value for 'message'
 *      captchaToken: // value for 'captchaToken'
 *   },
 * });
 */
export function useContactFormMutation(baseOptions?: Apollo.MutationHookOptions<ContactFormMutation, ContactFormMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<ContactFormMutation, ContactFormMutationVariables>(ContactFormDocument, options);
      }
export type ContactFormMutationHookResult = ReturnType<typeof useContactFormMutation>;
export type ContactFormMutationResult = Apollo.MutationResult<ContactFormMutation>;
export type ContactFormMutationOptions = Apollo.BaseMutationOptions<ContactFormMutation, ContactFormMutationVariables>;
export const CreateGuestIdentityDocument = gql`
    mutation CreateGuestIdentity($captchaToken: String) {
  createGuestIdentity(captchaToken: $captchaToken) {
    guestId
    guestSecret
  }
}
    `;
export type CreateGuestIdentityMutationFn = Apollo.MutationFunction<CreateGuestIdentityMutation, CreateGuestIdentityMutationVariables>;

/**
 * __useCreateGuestIdentityMutation__
 *
 * To run a mutation, you first call `useCreateGuestIdentityMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useCreateGuestIdentityMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [createGuestIdentityMutation, { data, loading, error }] = useCreateGuestIdentityMutation({
 *   variables: {
 *      captchaToken: // value for 'captchaToken'
 *   },
 * });
 */
export function useCreateGuestIdentityMutation(baseOptions?: Apollo.MutationHookOptions<CreateGuestIdentityMutation, CreateGuestIdentityMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<CreateGuestIdentityMutation, CreateGuestIdentityMutationVariables>(CreateGuestIdentityDocument, options);
      }
export type CreateGuestIdentityMutationHookResult = ReturnType<typeof useCreateGuestIdentityMutation>;
export type CreateGuestIdentityMutationResult = Apollo.MutationResult<CreateGuestIdentityMutation>;
export type CreateGuestIdentityMutationOptions = Apollo.BaseMutationOptions<CreateGuestIdentityMutation, CreateGuestIdentityMutationVariables>;
export const ClaimGuestReviewsDocument = gql`
    mutation ClaimGuestReviews($guestId: String!, $guestSecret: String!) {
  claimGuestReviews(guestId: $guestId, guestSecret: $guestSecret) {
    claimedCount
    conflictedCount
  }
}
    `;
export type ClaimGuestReviewsMutationFn = Apollo.MutationFunction<ClaimGuestReviewsMutation, ClaimGuestReviewsMutationVariables>;

/**
 * __useClaimGuestReviewsMutation__
 *
 * To run a mutation, you first call `useClaimGuestReviewsMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useClaimGuestReviewsMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [claimGuestReviewsMutation, { data, loading, error }] = useClaimGuestReviewsMutation({
 *   variables: {
 *      guestId: // value for 'guestId'
 *      guestSecret: // value for 'guestSecret'
 *   },
 * });
 */
export function useClaimGuestReviewsMutation(baseOptions?: Apollo.MutationHookOptions<ClaimGuestReviewsMutation, ClaimGuestReviewsMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<ClaimGuestReviewsMutation, ClaimGuestReviewsMutationVariables>(ClaimGuestReviewsDocument, options);
      }
export type ClaimGuestReviewsMutationHookResult = ReturnType<typeof useClaimGuestReviewsMutation>;
export type ClaimGuestReviewsMutationResult = Apollo.MutationResult<ClaimGuestReviewsMutation>;
export type ClaimGuestReviewsMutationOptions = Apollo.BaseMutationOptions<ClaimGuestReviewsMutation, ClaimGuestReviewsMutationVariables>;
export const GetArticlesDocument = gql`
    query GetArticles {
  articles {
    documentId
    title
    slug
    description
    tags
    publishedAt
    coverImage {
      url
      formats
      width
      height
      alternativeText
    }
    gallery {
      url
      formats
      alternativeText
    }
    seo {
      metaTitle
      metaDescription
      keywords
      canonicalURL
      metaImage {
        url
      }
    }
  }
}
    `;

/**
 * __useGetArticlesQuery__
 *
 * To run a query within a React component, call `useGetArticlesQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetArticlesQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetArticlesQuery({
 *   variables: {
 *   },
 * });
 */
export function useGetArticlesQuery(baseOptions?: Apollo.QueryHookOptions<GetArticlesQuery, GetArticlesQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<GetArticlesQuery, GetArticlesQueryVariables>(GetArticlesDocument, options);
      }
export function useGetArticlesLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<GetArticlesQuery, GetArticlesQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<GetArticlesQuery, GetArticlesQueryVariables>(GetArticlesDocument, options);
        }
export function useGetArticlesSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<GetArticlesQuery, GetArticlesQueryVariables>) {
          const options = baseOptions === Apollo.skipToken ? baseOptions : {...defaultOptions, ...baseOptions}
          return Apollo.useSuspenseQuery<GetArticlesQuery, GetArticlesQueryVariables>(GetArticlesDocument, options);
        }
export type GetArticlesQueryHookResult = ReturnType<typeof useGetArticlesQuery>;
export type GetArticlesLazyQueryHookResult = ReturnType<typeof useGetArticlesLazyQuery>;
export type GetArticlesSuspenseQueryHookResult = ReturnType<typeof useGetArticlesSuspenseQuery>;
export type GetArticlesQueryResult = Apollo.QueryResult<GetArticlesQuery, GetArticlesQueryVariables>;
export const GetArticleDocument = gql`
    query GetArticle($slug: String!) {
  articles(filters: {slug: {eq: $slug}}) {
    documentId
    title
    slug
    description
    content
    author
    featured
    tags
    viewCount
    publishedAt
    createdAt
    updatedAt
    coverImage {
      url
      formats
      width
      height
      alternativeText
    }
    gallery {
      url
      formats
      alternativeText
      width
      height
    }
    seo {
      metaTitle
      metaDescription
      canonicalURL
      metaImage {
        url
      }
    }
  }
}
    `;

/**
 * __useGetArticleQuery__
 *
 * To run a query within a React component, call `useGetArticleQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetArticleQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetArticleQuery({
 *   variables: {
 *      slug: // value for 'slug'
 *   },
 * });
 */
export function useGetArticleQuery(baseOptions: Apollo.QueryHookOptions<GetArticleQuery, GetArticleQueryVariables> & ({ variables: GetArticleQueryVariables; skip?: boolean; } | { skip: boolean; }) ) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<GetArticleQuery, GetArticleQueryVariables>(GetArticleDocument, options);
      }
export function useGetArticleLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<GetArticleQuery, GetArticleQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<GetArticleQuery, GetArticleQueryVariables>(GetArticleDocument, options);
        }
export function useGetArticleSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<GetArticleQuery, GetArticleQueryVariables>) {
          const options = baseOptions === Apollo.skipToken ? baseOptions : {...defaultOptions, ...baseOptions}
          return Apollo.useSuspenseQuery<GetArticleQuery, GetArticleQueryVariables>(GetArticleDocument, options);
        }
export type GetArticleQueryHookResult = ReturnType<typeof useGetArticleQuery>;
export type GetArticleLazyQueryHookResult = ReturnType<typeof useGetArticleLazyQuery>;
export type GetArticleSuspenseQueryHookResult = ReturnType<typeof useGetArticleSuspenseQuery>;
export type GetArticleQueryResult = Apollo.QueryResult<GetArticleQuery, GetArticleQueryVariables>;
export const GetArticleLinksDocument = gql`
    query GetArticleLinks($slugs: [String]!) {
  articles(filters: {slug: {in: $slugs}}) {
    documentId
    title
    slug
  }
}
    `;

/**
 * __useGetArticleLinksQuery__
 *
 * To run a query within a React component, call `useGetArticleLinksQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetArticleLinksQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetArticleLinksQuery({
 *   variables: {
 *      slugs: // value for 'slugs'
 *   },
 * });
 */
export function useGetArticleLinksQuery(baseOptions: Apollo.QueryHookOptions<GetArticleLinksQuery, GetArticleLinksQueryVariables> & ({ variables: GetArticleLinksQueryVariables; skip?: boolean; } | { skip: boolean; }) ) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<GetArticleLinksQuery, GetArticleLinksQueryVariables>(GetArticleLinksDocument, options);
      }
export function useGetArticleLinksLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<GetArticleLinksQuery, GetArticleLinksQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<GetArticleLinksQuery, GetArticleLinksQueryVariables>(GetArticleLinksDocument, options);
        }
export function useGetArticleLinksSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<GetArticleLinksQuery, GetArticleLinksQueryVariables>) {
          const options = baseOptions === Apollo.skipToken ? baseOptions : {...defaultOptions, ...baseOptions}
          return Apollo.useSuspenseQuery<GetArticleLinksQuery, GetArticleLinksQueryVariables>(GetArticleLinksDocument, options);
        }
export type GetArticleLinksQueryHookResult = ReturnType<typeof useGetArticleLinksQuery>;
export type GetArticleLinksLazyQueryHookResult = ReturnType<typeof useGetArticleLinksLazyQuery>;
export type GetArticleLinksSuspenseQueryHookResult = ReturnType<typeof useGetArticleLinksSuspenseQuery>;
export type GetArticleLinksQueryResult = Apollo.QueryResult<GetArticleLinksQuery, GetArticleLinksQueryVariables>;
export const SubmitPlaceSuggestionDocument = gql`
    mutation SubmitPlaceSuggestion($input: PlaceSuggestionInput!, $guestId: String, $guestSecret: String) {
  submitPlaceSuggestion(
    input: $input
    guestId: $guestId
    guestSecret: $guestSecret
  )
}
    `;
export type SubmitPlaceSuggestionMutationFn = Apollo.MutationFunction<SubmitPlaceSuggestionMutation, SubmitPlaceSuggestionMutationVariables>;

/**
 * __useSubmitPlaceSuggestionMutation__
 *
 * To run a mutation, you first call `useSubmitPlaceSuggestionMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useSubmitPlaceSuggestionMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [submitPlaceSuggestionMutation, { data, loading, error }] = useSubmitPlaceSuggestionMutation({
 *   variables: {
 *      input: // value for 'input'
 *      guestId: // value for 'guestId'
 *      guestSecret: // value for 'guestSecret'
 *   },
 * });
 */
export function useSubmitPlaceSuggestionMutation(baseOptions?: Apollo.MutationHookOptions<SubmitPlaceSuggestionMutation, SubmitPlaceSuggestionMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<SubmitPlaceSuggestionMutation, SubmitPlaceSuggestionMutationVariables>(SubmitPlaceSuggestionDocument, options);
      }
export type SubmitPlaceSuggestionMutationHookResult = ReturnType<typeof useSubmitPlaceSuggestionMutation>;
export type SubmitPlaceSuggestionMutationResult = Apollo.MutationResult<SubmitPlaceSuggestionMutation>;
export type SubmitPlaceSuggestionMutationOptions = Apollo.BaseMutationOptions<SubmitPlaceSuggestionMutation, SubmitPlaceSuggestionMutationVariables>;
export const UploadPlaceSuggestionPhotoDocument = gql`
    mutation UploadPlaceSuggestionPhoto($suggestionId: ID!, $fileBuffer: String!, $guestId: String, $guestSecret: String) {
  uploadPlaceSuggestionPhoto(
    suggestionId: $suggestionId
    fileBuffer: $fileBuffer
    guestId: $guestId
    guestSecret: $guestSecret
  ) {
    photoCount
  }
}
    `;
export type UploadPlaceSuggestionPhotoMutationFn = Apollo.MutationFunction<UploadPlaceSuggestionPhotoMutation, UploadPlaceSuggestionPhotoMutationVariables>;

/**
 * __useUploadPlaceSuggestionPhotoMutation__
 *
 * To run a mutation, you first call `useUploadPlaceSuggestionPhotoMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useUploadPlaceSuggestionPhotoMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [uploadPlaceSuggestionPhotoMutation, { data, loading, error }] = useUploadPlaceSuggestionPhotoMutation({
 *   variables: {
 *      suggestionId: // value for 'suggestionId'
 *      fileBuffer: // value for 'fileBuffer'
 *      guestId: // value for 'guestId'
 *      guestSecret: // value for 'guestSecret'
 *   },
 * });
 */
export function useUploadPlaceSuggestionPhotoMutation(baseOptions?: Apollo.MutationHookOptions<UploadPlaceSuggestionPhotoMutation, UploadPlaceSuggestionPhotoMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<UploadPlaceSuggestionPhotoMutation, UploadPlaceSuggestionPhotoMutationVariables>(UploadPlaceSuggestionPhotoDocument, options);
      }
export type UploadPlaceSuggestionPhotoMutationHookResult = ReturnType<typeof useUploadPlaceSuggestionPhotoMutation>;
export type UploadPlaceSuggestionPhotoMutationResult = Apollo.MutationResult<UploadPlaceSuggestionPhotoMutation>;
export type UploadPlaceSuggestionPhotoMutationOptions = Apollo.BaseMutationOptions<UploadPlaceSuggestionPhotoMutation, UploadPlaceSuggestionPhotoMutationVariables>;
export const PublishPlaceSuggestionDocument = gql`
    mutation PublishPlaceSuggestion($id: ID!, $token: String!, $input: PublishPlaceSuggestionInput!) {
  publishPlaceSuggestion(id: $id, token: $token, input: $input) {
    status
    publishedPlaceId
  }
}
    `;
export type PublishPlaceSuggestionMutationFn = Apollo.MutationFunction<PublishPlaceSuggestionMutation, PublishPlaceSuggestionMutationVariables>;

/**
 * __usePublishPlaceSuggestionMutation__
 *
 * To run a mutation, you first call `usePublishPlaceSuggestionMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `usePublishPlaceSuggestionMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [publishPlaceSuggestionMutation, { data, loading, error }] = usePublishPlaceSuggestionMutation({
 *   variables: {
 *      id: // value for 'id'
 *      token: // value for 'token'
 *      input: // value for 'input'
 *   },
 * });
 */
export function usePublishPlaceSuggestionMutation(baseOptions?: Apollo.MutationHookOptions<PublishPlaceSuggestionMutation, PublishPlaceSuggestionMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<PublishPlaceSuggestionMutation, PublishPlaceSuggestionMutationVariables>(PublishPlaceSuggestionDocument, options);
      }
export type PublishPlaceSuggestionMutationHookResult = ReturnType<typeof usePublishPlaceSuggestionMutation>;
export type PublishPlaceSuggestionMutationResult = Apollo.MutationResult<PublishPlaceSuggestionMutation>;
export type PublishPlaceSuggestionMutationOptions = Apollo.BaseMutationOptions<PublishPlaceSuggestionMutation, PublishPlaceSuggestionMutationVariables>;
export const RejectPlaceSuggestionDocument = gql`
    mutation RejectPlaceSuggestion($id: ID!, $token: String!) {
  rejectPlaceSuggestion(id: $id, token: $token) {
    status
    publishedPlaceId
  }
}
    `;
export type RejectPlaceSuggestionMutationFn = Apollo.MutationFunction<RejectPlaceSuggestionMutation, RejectPlaceSuggestionMutationVariables>;

/**
 * __useRejectPlaceSuggestionMutation__
 *
 * To run a mutation, you first call `useRejectPlaceSuggestionMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useRejectPlaceSuggestionMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [rejectPlaceSuggestionMutation, { data, loading, error }] = useRejectPlaceSuggestionMutation({
 *   variables: {
 *      id: // value for 'id'
 *      token: // value for 'token'
 *   },
 * });
 */
export function useRejectPlaceSuggestionMutation(baseOptions?: Apollo.MutationHookOptions<RejectPlaceSuggestionMutation, RejectPlaceSuggestionMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<RejectPlaceSuggestionMutation, RejectPlaceSuggestionMutationVariables>(RejectPlaceSuggestionDocument, options);
      }
export type RejectPlaceSuggestionMutationHookResult = ReturnType<typeof useRejectPlaceSuggestionMutation>;
export type RejectPlaceSuggestionMutationResult = Apollo.MutationResult<RejectPlaceSuggestionMutation>;
export type RejectPlaceSuggestionMutationOptions = Apollo.BaseMutationOptions<RejectPlaceSuggestionMutation, RejectPlaceSuggestionMutationVariables>;
export const UploadPlaceSuggestionPhotoAsAdminDocument = gql`
    mutation UploadPlaceSuggestionPhotoAsAdmin($id: ID!, $token: String!, $fileBuffer: String!) {
  uploadPlaceSuggestionPhotoAsAdmin(
    id: $id
    token: $token
    fileBuffer: $fileBuffer
  )
}
    `;
export type UploadPlaceSuggestionPhotoAsAdminMutationFn = Apollo.MutationFunction<UploadPlaceSuggestionPhotoAsAdminMutation, UploadPlaceSuggestionPhotoAsAdminMutationVariables>;

/**
 * __useUploadPlaceSuggestionPhotoAsAdminMutation__
 *
 * To run a mutation, you first call `useUploadPlaceSuggestionPhotoAsAdminMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useUploadPlaceSuggestionPhotoAsAdminMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [uploadPlaceSuggestionPhotoAsAdminMutation, { data, loading, error }] = useUploadPlaceSuggestionPhotoAsAdminMutation({
 *   variables: {
 *      id: // value for 'id'
 *      token: // value for 'token'
 *      fileBuffer: // value for 'fileBuffer'
 *   },
 * });
 */
export function useUploadPlaceSuggestionPhotoAsAdminMutation(baseOptions?: Apollo.MutationHookOptions<UploadPlaceSuggestionPhotoAsAdminMutation, UploadPlaceSuggestionPhotoAsAdminMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<UploadPlaceSuggestionPhotoAsAdminMutation, UploadPlaceSuggestionPhotoAsAdminMutationVariables>(UploadPlaceSuggestionPhotoAsAdminDocument, options);
      }
export type UploadPlaceSuggestionPhotoAsAdminMutationHookResult = ReturnType<typeof useUploadPlaceSuggestionPhotoAsAdminMutation>;
export type UploadPlaceSuggestionPhotoAsAdminMutationResult = Apollo.MutationResult<UploadPlaceSuggestionPhotoAsAdminMutation>;
export type UploadPlaceSuggestionPhotoAsAdminMutationOptions = Apollo.BaseMutationOptions<UploadPlaceSuggestionPhotoAsAdminMutation, UploadPlaceSuggestionPhotoAsAdminMutationVariables>;
export const DeletePlaceSuggestionPhotoDocument = gql`
    mutation DeletePlaceSuggestionPhoto($id: ID!, $token: String!, $path: String!) {
  deletePlaceSuggestionPhoto(id: $id, token: $token, path: $path)
}
    `;
export type DeletePlaceSuggestionPhotoMutationFn = Apollo.MutationFunction<DeletePlaceSuggestionPhotoMutation, DeletePlaceSuggestionPhotoMutationVariables>;

/**
 * __useDeletePlaceSuggestionPhotoMutation__
 *
 * To run a mutation, you first call `useDeletePlaceSuggestionPhotoMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useDeletePlaceSuggestionPhotoMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [deletePlaceSuggestionPhotoMutation, { data, loading, error }] = useDeletePlaceSuggestionPhotoMutation({
 *   variables: {
 *      id: // value for 'id'
 *      token: // value for 'token'
 *      path: // value for 'path'
 *   },
 * });
 */
export function useDeletePlaceSuggestionPhotoMutation(baseOptions?: Apollo.MutationHookOptions<DeletePlaceSuggestionPhotoMutation, DeletePlaceSuggestionPhotoMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<DeletePlaceSuggestionPhotoMutation, DeletePlaceSuggestionPhotoMutationVariables>(DeletePlaceSuggestionPhotoDocument, options);
      }
export type DeletePlaceSuggestionPhotoMutationHookResult = ReturnType<typeof useDeletePlaceSuggestionPhotoMutation>;
export type DeletePlaceSuggestionPhotoMutationResult = Apollo.MutationResult<DeletePlaceSuggestionPhotoMutation>;
export type DeletePlaceSuggestionPhotoMutationOptions = Apollo.BaseMutationOptions<DeletePlaceSuggestionPhotoMutation, DeletePlaceSuggestionPhotoMutationVariables>;
export const PlaceSuggestionForReviewDocument = gql`
    query PlaceSuggestionForReview($id: ID!, $token: String!) {
  placeSuggestionForReview(id: $id, token: $token) {
    id
    name
    address
    description
    instagram
    suggestedBy
    status
    publishedPlaceId
    photos
    similarPending {
      id
      name
      address
    }
  }
}
    `;

/**
 * __usePlaceSuggestionForReviewQuery__
 *
 * To run a query within a React component, call `usePlaceSuggestionForReviewQuery` and pass it any options that fit your needs.
 * When your component renders, `usePlaceSuggestionForReviewQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = usePlaceSuggestionForReviewQuery({
 *   variables: {
 *      id: // value for 'id'
 *      token: // value for 'token'
 *   },
 * });
 */
export function usePlaceSuggestionForReviewQuery(baseOptions: Apollo.QueryHookOptions<PlaceSuggestionForReviewQuery, PlaceSuggestionForReviewQueryVariables> & ({ variables: PlaceSuggestionForReviewQueryVariables; skip?: boolean; } | { skip: boolean; }) ) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<PlaceSuggestionForReviewQuery, PlaceSuggestionForReviewQueryVariables>(PlaceSuggestionForReviewDocument, options);
      }
export function usePlaceSuggestionForReviewLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<PlaceSuggestionForReviewQuery, PlaceSuggestionForReviewQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<PlaceSuggestionForReviewQuery, PlaceSuggestionForReviewQueryVariables>(PlaceSuggestionForReviewDocument, options);
        }
export function usePlaceSuggestionForReviewSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<PlaceSuggestionForReviewQuery, PlaceSuggestionForReviewQueryVariables>) {
          const options = baseOptions === Apollo.skipToken ? baseOptions : {...defaultOptions, ...baseOptions}
          return Apollo.useSuspenseQuery<PlaceSuggestionForReviewQuery, PlaceSuggestionForReviewQueryVariables>(PlaceSuggestionForReviewDocument, options);
        }
export type PlaceSuggestionForReviewQueryHookResult = ReturnType<typeof usePlaceSuggestionForReviewQuery>;
export type PlaceSuggestionForReviewLazyQueryHookResult = ReturnType<typeof usePlaceSuggestionForReviewLazyQuery>;
export type PlaceSuggestionForReviewSuspenseQueryHookResult = ReturnType<typeof usePlaceSuggestionForReviewSuspenseQuery>;
export type PlaceSuggestionForReviewQueryResult = Apollo.QueryResult<PlaceSuggestionForReviewQuery, PlaceSuggestionForReviewQueryVariables>;
export const FindGoogleIdsForSuggestionDocument = gql`
    query FindGoogleIdsForSuggestion($id: ID!, $token: String!) {
  findGoogleIdsForSuggestion(id: $id, token: $token) {
    googleId
    existingPlaceId
  }
}
    `;

/**
 * __useFindGoogleIdsForSuggestionQuery__
 *
 * To run a query within a React component, call `useFindGoogleIdsForSuggestionQuery` and pass it any options that fit your needs.
 * When your component renders, `useFindGoogleIdsForSuggestionQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useFindGoogleIdsForSuggestionQuery({
 *   variables: {
 *      id: // value for 'id'
 *      token: // value for 'token'
 *   },
 * });
 */
export function useFindGoogleIdsForSuggestionQuery(baseOptions: Apollo.QueryHookOptions<FindGoogleIdsForSuggestionQuery, FindGoogleIdsForSuggestionQueryVariables> & ({ variables: FindGoogleIdsForSuggestionQueryVariables; skip?: boolean; } | { skip: boolean; }) ) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<FindGoogleIdsForSuggestionQuery, FindGoogleIdsForSuggestionQueryVariables>(FindGoogleIdsForSuggestionDocument, options);
      }
export function useFindGoogleIdsForSuggestionLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<FindGoogleIdsForSuggestionQuery, FindGoogleIdsForSuggestionQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<FindGoogleIdsForSuggestionQuery, FindGoogleIdsForSuggestionQueryVariables>(FindGoogleIdsForSuggestionDocument, options);
        }
export function useFindGoogleIdsForSuggestionSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<FindGoogleIdsForSuggestionQuery, FindGoogleIdsForSuggestionQueryVariables>) {
          const options = baseOptions === Apollo.skipToken ? baseOptions : {...defaultOptions, ...baseOptions}
          return Apollo.useSuspenseQuery<FindGoogleIdsForSuggestionQuery, FindGoogleIdsForSuggestionQueryVariables>(FindGoogleIdsForSuggestionDocument, options);
        }
export type FindGoogleIdsForSuggestionQueryHookResult = ReturnType<typeof useFindGoogleIdsForSuggestionQuery>;
export type FindGoogleIdsForSuggestionLazyQueryHookResult = ReturnType<typeof useFindGoogleIdsForSuggestionLazyQuery>;
export type FindGoogleIdsForSuggestionSuspenseQueryHookResult = ReturnType<typeof useFindGoogleIdsForSuggestionSuspenseQuery>;
export type FindGoogleIdsForSuggestionQueryResult = Apollo.QueryResult<FindGoogleIdsForSuggestionQuery, FindGoogleIdsForSuggestionQueryVariables>;
export const ToggleFavoriteDocument = gql`
    mutation ToggleFavorite($placeId: ID!) {
  toggleFavorite(placeId: $placeId)
}
    `;
export type ToggleFavoriteMutationFn = Apollo.MutationFunction<ToggleFavoriteMutation, ToggleFavoriteMutationVariables>;

/**
 * __useToggleFavoriteMutation__
 *
 * To run a mutation, you first call `useToggleFavoriteMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useToggleFavoriteMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [toggleFavoriteMutation, { data, loading, error }] = useToggleFavoriteMutation({
 *   variables: {
 *      placeId: // value for 'placeId'
 *   },
 * });
 */
export function useToggleFavoriteMutation(baseOptions?: Apollo.MutationHookOptions<ToggleFavoriteMutation, ToggleFavoriteMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<ToggleFavoriteMutation, ToggleFavoriteMutationVariables>(ToggleFavoriteDocument, options);
      }
export type ToggleFavoriteMutationHookResult = ReturnType<typeof useToggleFavoriteMutation>;
export type ToggleFavoriteMutationResult = Apollo.MutationResult<ToggleFavoriteMutation>;
export type ToggleFavoriteMutationOptions = Apollo.BaseMutationOptions<ToggleFavoriteMutation, ToggleFavoriteMutationVariables>;
export const ToggleCharacteristicDocument = gql`
    mutation ToggleCharacteristic($placeId: ID!, $characteristic: Characteristic!, $guestId: String, $guestSecret: String) {
  toggleCharacteristic(
    placeId: $placeId
    characteristic: $characteristic
    guestId: $guestId
    guestSecret: $guestSecret
  ) {
    success
  }
}
    `;
export type ToggleCharacteristicMutationFn = Apollo.MutationFunction<ToggleCharacteristicMutation, ToggleCharacteristicMutationVariables>;

/**
 * __useToggleCharacteristicMutation__
 *
 * To run a mutation, you first call `useToggleCharacteristicMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useToggleCharacteristicMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [toggleCharacteristicMutation, { data, loading, error }] = useToggleCharacteristicMutation({
 *   variables: {
 *      placeId: // value for 'placeId'
 *      characteristic: // value for 'characteristic'
 *      guestId: // value for 'guestId'
 *      guestSecret: // value for 'guestSecret'
 *   },
 * });
 */
export function useToggleCharacteristicMutation(baseOptions?: Apollo.MutationHookOptions<ToggleCharacteristicMutation, ToggleCharacteristicMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<ToggleCharacteristicMutation, ToggleCharacteristicMutationVariables>(ToggleCharacteristicDocument, options);
      }
export type ToggleCharacteristicMutationHookResult = ReturnType<typeof useToggleCharacteristicMutation>;
export type ToggleCharacteristicMutationResult = Apollo.MutationResult<ToggleCharacteristicMutation>;
export type ToggleCharacteristicMutationOptions = Apollo.BaseMutationOptions<ToggleCharacteristicMutation, ToggleCharacteristicMutationVariables>;
export const GetPlacesDocument = gql`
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

/**
 * __useGetPlacesQuery__
 *
 * To run a query within a React component, call `useGetPlacesQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetPlacesQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetPlacesQuery({
 *   variables: {
 *      limit: // value for 'limit'
 *      offset: // value for 'offset'
 *   },
 * });
 */
export function useGetPlacesQuery(baseOptions?: Apollo.QueryHookOptions<GetPlacesQuery, GetPlacesQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<GetPlacesQuery, GetPlacesQueryVariables>(GetPlacesDocument, options);
      }
export function useGetPlacesLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<GetPlacesQuery, GetPlacesQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<GetPlacesQuery, GetPlacesQueryVariables>(GetPlacesDocument, options);
        }
export function useGetPlacesSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<GetPlacesQuery, GetPlacesQueryVariables>) {
          const options = baseOptions === Apollo.skipToken ? baseOptions : {...defaultOptions, ...baseOptions}
          return Apollo.useSuspenseQuery<GetPlacesQuery, GetPlacesQueryVariables>(GetPlacesDocument, options);
        }
export type GetPlacesQueryHookResult = ReturnType<typeof useGetPlacesQuery>;
export type GetPlacesLazyQueryHookResult = ReturnType<typeof useGetPlacesLazyQuery>;
export type GetPlacesSuspenseQueryHookResult = ReturnType<typeof useGetPlacesSuspenseQuery>;
export type GetPlacesQueryResult = Apollo.QueryResult<GetPlacesQuery, GetPlacesQueryVariables>;
export const GetFavoritePlacesDocument = gql`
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

/**
 * __useGetFavoritePlacesQuery__
 *
 * To run a query within a React component, call `useGetFavoritePlacesQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetFavoritePlacesQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetFavoritePlacesQuery({
 *   variables: {
 *   },
 * });
 */
export function useGetFavoritePlacesQuery(baseOptions?: Apollo.QueryHookOptions<GetFavoritePlacesQuery, GetFavoritePlacesQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<GetFavoritePlacesQuery, GetFavoritePlacesQueryVariables>(GetFavoritePlacesDocument, options);
      }
export function useGetFavoritePlacesLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<GetFavoritePlacesQuery, GetFavoritePlacesQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<GetFavoritePlacesQuery, GetFavoritePlacesQueryVariables>(GetFavoritePlacesDocument, options);
        }
export function useGetFavoritePlacesSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<GetFavoritePlacesQuery, GetFavoritePlacesQueryVariables>) {
          const options = baseOptions === Apollo.skipToken ? baseOptions : {...defaultOptions, ...baseOptions}
          return Apollo.useSuspenseQuery<GetFavoritePlacesQuery, GetFavoritePlacesQueryVariables>(GetFavoritePlacesDocument, options);
        }
export type GetFavoritePlacesQueryHookResult = ReturnType<typeof useGetFavoritePlacesQuery>;
export type GetFavoritePlacesLazyQueryHookResult = ReturnType<typeof useGetFavoritePlacesLazyQuery>;
export type GetFavoritePlacesSuspenseQueryHookResult = ReturnType<typeof useGetFavoritePlacesSuspenseQuery>;
export type GetFavoritePlacesQueryResult = Apollo.QueryResult<GetFavoritePlacesQuery, GetFavoritePlacesQueryVariables>;
export const PlaceDocument = gql`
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

/**
 * __usePlaceQuery__
 *
 * To run a query within a React component, call `usePlaceQuery` and pass it any options that fit your needs.
 * When your component renders, `usePlaceQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = usePlaceQuery({
 *   variables: {
 *      placeId: // value for 'placeId'
 *   },
 * });
 */
export function usePlaceQuery(baseOptions: Apollo.QueryHookOptions<PlaceQuery, PlaceQueryVariables> & ({ variables: PlaceQueryVariables; skip?: boolean; } | { skip: boolean; }) ) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<PlaceQuery, PlaceQueryVariables>(PlaceDocument, options);
      }
export function usePlaceLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<PlaceQuery, PlaceQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<PlaceQuery, PlaceQueryVariables>(PlaceDocument, options);
        }
export function usePlaceSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<PlaceQuery, PlaceQueryVariables>) {
          const options = baseOptions === Apollo.skipToken ? baseOptions : {...defaultOptions, ...baseOptions}
          return Apollo.useSuspenseQuery<PlaceQuery, PlaceQueryVariables>(PlaceDocument, options);
        }
export type PlaceQueryHookResult = ReturnType<typeof usePlaceQuery>;
export type PlaceLazyQueryHookResult = ReturnType<typeof usePlaceLazyQuery>;
export type PlaceSuspenseQueryHookResult = ReturnType<typeof usePlaceSuspenseQuery>;
export type PlaceQueryResult = Apollo.QueryResult<PlaceQuery, PlaceQueryVariables>;
export const FilteredPlacesDocument = gql`
    query FilteredPlaces($neighborhood: [String], $minRating: Float, $featureIds: [ID!]) {
  filteredPlaces(
    neighborhood: $neighborhood
    minRating: $minRating
    featureIds: $featureIds
  ) {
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

/**
 * __useFilteredPlacesQuery__
 *
 * To run a query within a React component, call `useFilteredPlacesQuery` and pass it any options that fit your needs.
 * When your component renders, `useFilteredPlacesQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useFilteredPlacesQuery({
 *   variables: {
 *      neighborhood: // value for 'neighborhood'
 *      minRating: // value for 'minRating'
 *      featureIds: // value for 'featureIds'
 *   },
 * });
 */
export function useFilteredPlacesQuery(baseOptions?: Apollo.QueryHookOptions<FilteredPlacesQuery, FilteredPlacesQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<FilteredPlacesQuery, FilteredPlacesQueryVariables>(FilteredPlacesDocument, options);
      }
export function useFilteredPlacesLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<FilteredPlacesQuery, FilteredPlacesQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<FilteredPlacesQuery, FilteredPlacesQueryVariables>(FilteredPlacesDocument, options);
        }
export function useFilteredPlacesSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<FilteredPlacesQuery, FilteredPlacesQueryVariables>) {
          const options = baseOptions === Apollo.skipToken ? baseOptions : {...defaultOptions, ...baseOptions}
          return Apollo.useSuspenseQuery<FilteredPlacesQuery, FilteredPlacesQueryVariables>(FilteredPlacesDocument, options);
        }
export type FilteredPlacesQueryHookResult = ReturnType<typeof useFilteredPlacesQuery>;
export type FilteredPlacesLazyQueryHookResult = ReturnType<typeof useFilteredPlacesLazyQuery>;
export type FilteredPlacesSuspenseQueryHookResult = ReturnType<typeof useFilteredPlacesSuspenseQuery>;
export type FilteredPlacesQueryResult = Apollo.QueryResult<FilteredPlacesQuery, FilteredPlacesQueryVariables>;
export const AvailableNeighborhoodsDocument = gql`
    query AvailableNeighborhoods {
  availableNeighborhoods {
    neighborhoods
    total
  }
}
    `;

/**
 * __useAvailableNeighborhoodsQuery__
 *
 * To run a query within a React component, call `useAvailableNeighborhoodsQuery` and pass it any options that fit your needs.
 * When your component renders, `useAvailableNeighborhoodsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useAvailableNeighborhoodsQuery({
 *   variables: {
 *   },
 * });
 */
export function useAvailableNeighborhoodsQuery(baseOptions?: Apollo.QueryHookOptions<AvailableNeighborhoodsQuery, AvailableNeighborhoodsQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<AvailableNeighborhoodsQuery, AvailableNeighborhoodsQueryVariables>(AvailableNeighborhoodsDocument, options);
      }
export function useAvailableNeighborhoodsLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<AvailableNeighborhoodsQuery, AvailableNeighborhoodsQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<AvailableNeighborhoodsQuery, AvailableNeighborhoodsQueryVariables>(AvailableNeighborhoodsDocument, options);
        }
export function useAvailableNeighborhoodsSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<AvailableNeighborhoodsQuery, AvailableNeighborhoodsQueryVariables>) {
          const options = baseOptions === Apollo.skipToken ? baseOptions : {...defaultOptions, ...baseOptions}
          return Apollo.useSuspenseQuery<AvailableNeighborhoodsQuery, AvailableNeighborhoodsQueryVariables>(AvailableNeighborhoodsDocument, options);
        }
export type AvailableNeighborhoodsQueryHookResult = ReturnType<typeof useAvailableNeighborhoodsQuery>;
export type AvailableNeighborhoodsLazyQueryHookResult = ReturnType<typeof useAvailableNeighborhoodsLazyQuery>;
export type AvailableNeighborhoodsSuspenseQueryHookResult = ReturnType<typeof useAvailableNeighborhoodsSuspenseQuery>;
export type AvailableNeighborhoodsQueryResult = Apollo.QueryResult<AvailableNeighborhoodsQuery, AvailableNeighborhoodsQueryVariables>;
export const FeatureGroupsDocument = gql`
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

/**
 * __useFeatureGroupsQuery__
 *
 * To run a query within a React component, call `useFeatureGroupsQuery` and pass it any options that fit your needs.
 * When your component renders, `useFeatureGroupsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useFeatureGroupsQuery({
 *   variables: {
 *   },
 * });
 */
export function useFeatureGroupsQuery(baseOptions?: Apollo.QueryHookOptions<FeatureGroupsQuery, FeatureGroupsQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<FeatureGroupsQuery, FeatureGroupsQueryVariables>(FeatureGroupsDocument, options);
      }
export function useFeatureGroupsLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<FeatureGroupsQuery, FeatureGroupsQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<FeatureGroupsQuery, FeatureGroupsQueryVariables>(FeatureGroupsDocument, options);
        }
export function useFeatureGroupsSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<FeatureGroupsQuery, FeatureGroupsQueryVariables>) {
          const options = baseOptions === Apollo.skipToken ? baseOptions : {...defaultOptions, ...baseOptions}
          return Apollo.useSuspenseQuery<FeatureGroupsQuery, FeatureGroupsQueryVariables>(FeatureGroupsDocument, options);
        }
export type FeatureGroupsQueryHookResult = ReturnType<typeof useFeatureGroupsQuery>;
export type FeatureGroupsLazyQueryHookResult = ReturnType<typeof useFeatureGroupsLazyQuery>;
export type FeatureGroupsSuspenseQueryHookResult = ReturnType<typeof useFeatureGroupsSuspenseQuery>;
export type FeatureGroupsQueryResult = Apollo.QueryResult<FeatureGroupsQuery, FeatureGroupsQueryVariables>;
export const NeighborhoodShortlistsDocument = gql`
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

/**
 * __useNeighborhoodShortlistsQuery__
 *
 * To run a query within a React component, call `useNeighborhoodShortlistsQuery` and pass it any options that fit your needs.
 * When your component renders, `useNeighborhoodShortlistsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useNeighborhoodShortlistsQuery({
 *   variables: {
 *      neighborhood: // value for 'neighborhood'
 *   },
 * });
 */
export function useNeighborhoodShortlistsQuery(baseOptions: Apollo.QueryHookOptions<NeighborhoodShortlistsQuery, NeighborhoodShortlistsQueryVariables> & ({ variables: NeighborhoodShortlistsQueryVariables; skip?: boolean; } | { skip: boolean; }) ) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<NeighborhoodShortlistsQuery, NeighborhoodShortlistsQueryVariables>(NeighborhoodShortlistsDocument, options);
      }
export function useNeighborhoodShortlistsLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<NeighborhoodShortlistsQuery, NeighborhoodShortlistsQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<NeighborhoodShortlistsQuery, NeighborhoodShortlistsQueryVariables>(NeighborhoodShortlistsDocument, options);
        }
export function useNeighborhoodShortlistsSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<NeighborhoodShortlistsQuery, NeighborhoodShortlistsQueryVariables>) {
          const options = baseOptions === Apollo.skipToken ? baseOptions : {...defaultOptions, ...baseOptions}
          return Apollo.useSuspenseQuery<NeighborhoodShortlistsQuery, NeighborhoodShortlistsQueryVariables>(NeighborhoodShortlistsDocument, options);
        }
export type NeighborhoodShortlistsQueryHookResult = ReturnType<typeof useNeighborhoodShortlistsQuery>;
export type NeighborhoodShortlistsLazyQueryHookResult = ReturnType<typeof useNeighborhoodShortlistsLazyQuery>;
export type NeighborhoodShortlistsSuspenseQueryHookResult = ReturnType<typeof useNeighborhoodShortlistsSuspenseQuery>;
export type NeighborhoodShortlistsQueryResult = Apollo.QueryResult<NeighborhoodShortlistsQuery, NeighborhoodShortlistsQueryVariables>;
export const CollectionDocument = gql`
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

/**
 * __useCollectionQuery__
 *
 * To run a query within a React component, call `useCollectionQuery` and pass it any options that fit your needs.
 * When your component renders, `useCollectionQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useCollectionQuery({
 *   variables: {
 *      ortsteil: // value for 'ortsteil'
 *      theme: // value for 'theme'
 *   },
 * });
 */
export function useCollectionQuery(baseOptions: Apollo.QueryHookOptions<CollectionQuery, CollectionQueryVariables> & ({ variables: CollectionQueryVariables; skip?: boolean; } | { skip: boolean; }) ) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<CollectionQuery, CollectionQueryVariables>(CollectionDocument, options);
      }
export function useCollectionLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<CollectionQuery, CollectionQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<CollectionQuery, CollectionQueryVariables>(CollectionDocument, options);
        }
export function useCollectionSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<CollectionQuery, CollectionQueryVariables>) {
          const options = baseOptions === Apollo.skipToken ? baseOptions : {...defaultOptions, ...baseOptions}
          return Apollo.useSuspenseQuery<CollectionQuery, CollectionQueryVariables>(CollectionDocument, options);
        }
export type CollectionQueryHookResult = ReturnType<typeof useCollectionQuery>;
export type CollectionLazyQueryHookResult = ReturnType<typeof useCollectionLazyQuery>;
export type CollectionSuspenseQueryHookResult = ReturnType<typeof useCollectionSuspenseQuery>;
export type CollectionQueryResult = Apollo.QueryResult<CollectionQuery, CollectionQueryVariables>;
export const NearbyPlacesDocument = gql`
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

/**
 * __useNearbyPlacesQuery__
 *
 * To run a query within a React component, call `useNearbyPlacesQuery` and pass it any options that fit your needs.
 * When your component renders, `useNearbyPlacesQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useNearbyPlacesQuery({
 *   variables: {
 *      placeId: // value for 'placeId'
 *   },
 * });
 */
export function useNearbyPlacesQuery(baseOptions: Apollo.QueryHookOptions<NearbyPlacesQuery, NearbyPlacesQueryVariables> & ({ variables: NearbyPlacesQueryVariables; skip?: boolean; } | { skip: boolean; }) ) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<NearbyPlacesQuery, NearbyPlacesQueryVariables>(NearbyPlacesDocument, options);
      }
export function useNearbyPlacesLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<NearbyPlacesQuery, NearbyPlacesQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<NearbyPlacesQuery, NearbyPlacesQueryVariables>(NearbyPlacesDocument, options);
        }
export function useNearbyPlacesSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<NearbyPlacesQuery, NearbyPlacesQueryVariables>) {
          const options = baseOptions === Apollo.skipToken ? baseOptions : {...defaultOptions, ...baseOptions}
          return Apollo.useSuspenseQuery<NearbyPlacesQuery, NearbyPlacesQueryVariables>(NearbyPlacesDocument, options);
        }
export type NearbyPlacesQueryHookResult = ReturnType<typeof useNearbyPlacesQuery>;
export type NearbyPlacesLazyQueryHookResult = ReturnType<typeof useNearbyPlacesLazyQuery>;
export type NearbyPlacesSuspenseQueryHookResult = ReturnType<typeof useNearbyPlacesSuspenseQuery>;
export type NearbyPlacesQueryResult = Apollo.QueryResult<NearbyPlacesQuery, NearbyPlacesQueryVariables>;
export const CollectionTotalsDocument = gql`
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

/**
 * __useCollectionTotalsQuery__
 *
 * To run a query within a React component, call `useCollectionTotalsQuery` and pass it any options that fit your needs.
 * When your component renders, `useCollectionTotalsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useCollectionTotalsQuery({
 *   variables: {
 *   },
 * });
 */
export function useCollectionTotalsQuery(baseOptions?: Apollo.QueryHookOptions<CollectionTotalsQuery, CollectionTotalsQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<CollectionTotalsQuery, CollectionTotalsQueryVariables>(CollectionTotalsDocument, options);
      }
export function useCollectionTotalsLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<CollectionTotalsQuery, CollectionTotalsQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<CollectionTotalsQuery, CollectionTotalsQueryVariables>(CollectionTotalsDocument, options);
        }
export function useCollectionTotalsSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<CollectionTotalsQuery, CollectionTotalsQueryVariables>) {
          const options = baseOptions === Apollo.skipToken ? baseOptions : {...defaultOptions, ...baseOptions}
          return Apollo.useSuspenseQuery<CollectionTotalsQuery, CollectionTotalsQueryVariables>(CollectionTotalsDocument, options);
        }
export type CollectionTotalsQueryHookResult = ReturnType<typeof useCollectionTotalsQuery>;
export type CollectionTotalsLazyQueryHookResult = ReturnType<typeof useCollectionTotalsLazyQuery>;
export type CollectionTotalsSuspenseQueryHookResult = ReturnType<typeof useCollectionTotalsSuspenseQuery>;
export type CollectionTotalsQueryResult = Apollo.QueryResult<CollectionTotalsQuery, CollectionTotalsQueryVariables>;
export const PlaceNamesDocument = gql`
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

/**
 * __usePlaceNamesQuery__
 *
 * To run a query within a React component, call `usePlaceNamesQuery` and pass it any options that fit your needs.
 * When your component renders, `usePlaceNamesQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = usePlaceNamesQuery({
 *   variables: {
 *   },
 * });
 */
export function usePlaceNamesQuery(baseOptions?: Apollo.QueryHookOptions<PlaceNamesQuery, PlaceNamesQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<PlaceNamesQuery, PlaceNamesQueryVariables>(PlaceNamesDocument, options);
      }
export function usePlaceNamesLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<PlaceNamesQuery, PlaceNamesQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<PlaceNamesQuery, PlaceNamesQueryVariables>(PlaceNamesDocument, options);
        }
export function usePlaceNamesSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<PlaceNamesQuery, PlaceNamesQueryVariables>) {
          const options = baseOptions === Apollo.skipToken ? baseOptions : {...defaultOptions, ...baseOptions}
          return Apollo.useSuspenseQuery<PlaceNamesQuery, PlaceNamesQueryVariables>(PlaceNamesDocument, options);
        }
export type PlaceNamesQueryHookResult = ReturnType<typeof usePlaceNamesQuery>;
export type PlaceNamesLazyQueryHookResult = ReturnType<typeof usePlaceNamesLazyQuery>;
export type PlaceNamesSuspenseQueryHookResult = ReturnType<typeof usePlaceNamesSuspenseQuery>;
export type PlaceNamesQueryResult = Apollo.QueryResult<PlaceNamesQuery, PlaceNamesQueryVariables>;
export const FilteredPlaceIdsDocument = gql`
    query FilteredPlaceIds($neighborhood: [String], $minRating: Float, $featureIds: [ID!]) {
  filteredPlaces(
    neighborhood: $neighborhood
    minRating: $minRating
    featureIds: $featureIds
  ) {
    places {
      id
    }
  }
}
    `;

/**
 * __useFilteredPlaceIdsQuery__
 *
 * To run a query within a React component, call `useFilteredPlaceIdsQuery` and pass it any options that fit your needs.
 * When your component renders, `useFilteredPlaceIdsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useFilteredPlaceIdsQuery({
 *   variables: {
 *      neighborhood: // value for 'neighborhood'
 *      minRating: // value for 'minRating'
 *      featureIds: // value for 'featureIds'
 *   },
 * });
 */
export function useFilteredPlaceIdsQuery(baseOptions?: Apollo.QueryHookOptions<FilteredPlaceIdsQuery, FilteredPlaceIdsQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<FilteredPlaceIdsQuery, FilteredPlaceIdsQueryVariables>(FilteredPlaceIdsDocument, options);
      }
export function useFilteredPlaceIdsLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<FilteredPlaceIdsQuery, FilteredPlaceIdsQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<FilteredPlaceIdsQuery, FilteredPlaceIdsQueryVariables>(FilteredPlaceIdsDocument, options);
        }
export function useFilteredPlaceIdsSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<FilteredPlaceIdsQuery, FilteredPlaceIdsQueryVariables>) {
          const options = baseOptions === Apollo.skipToken ? baseOptions : {...defaultOptions, ...baseOptions}
          return Apollo.useSuspenseQuery<FilteredPlaceIdsQuery, FilteredPlaceIdsQueryVariables>(FilteredPlaceIdsDocument, options);
        }
export type FilteredPlaceIdsQueryHookResult = ReturnType<typeof useFilteredPlaceIdsQuery>;
export type FilteredPlaceIdsLazyQueryHookResult = ReturnType<typeof useFilteredPlaceIdsLazyQuery>;
export type FilteredPlaceIdsSuspenseQueryHookResult = ReturnType<typeof useFilteredPlaceIdsSuspenseQuery>;
export type FilteredPlaceIdsQueryResult = Apollo.QueryResult<FilteredPlaceIdsQuery, FilteredPlaceIdsQueryVariables>;
export const FilteredPlacesCountDocument = gql`
    query FilteredPlacesCount($neighborhood: [String], $minRating: Float, $featureIds: [ID!]) {
  filteredPlaces(
    neighborhood: $neighborhood
    minRating: $minRating
    featureIds: $featureIds
  ) {
    total
  }
}
    `;

/**
 * __useFilteredPlacesCountQuery__
 *
 * To run a query within a React component, call `useFilteredPlacesCountQuery` and pass it any options that fit your needs.
 * When your component renders, `useFilteredPlacesCountQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useFilteredPlacesCountQuery({
 *   variables: {
 *      neighborhood: // value for 'neighborhood'
 *      minRating: // value for 'minRating'
 *      featureIds: // value for 'featureIds'
 *   },
 * });
 */
export function useFilteredPlacesCountQuery(baseOptions?: Apollo.QueryHookOptions<FilteredPlacesCountQuery, FilteredPlacesCountQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<FilteredPlacesCountQuery, FilteredPlacesCountQueryVariables>(FilteredPlacesCountDocument, options);
      }
export function useFilteredPlacesCountLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<FilteredPlacesCountQuery, FilteredPlacesCountQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<FilteredPlacesCountQuery, FilteredPlacesCountQueryVariables>(FilteredPlacesCountDocument, options);
        }
export function useFilteredPlacesCountSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<FilteredPlacesCountQuery, FilteredPlacesCountQueryVariables>) {
          const options = baseOptions === Apollo.skipToken ? baseOptions : {...defaultOptions, ...baseOptions}
          return Apollo.useSuspenseQuery<FilteredPlacesCountQuery, FilteredPlacesCountQueryVariables>(FilteredPlacesCountDocument, options);
        }
export type FilteredPlacesCountQueryHookResult = ReturnType<typeof useFilteredPlacesCountQuery>;
export type FilteredPlacesCountLazyQueryHookResult = ReturnType<typeof useFilteredPlacesCountLazyQuery>;
export type FilteredPlacesCountSuspenseQueryHookResult = ReturnType<typeof useFilteredPlacesCountSuspenseQuery>;
export type FilteredPlacesCountQueryResult = Apollo.QueryResult<FilteredPlacesCountQuery, FilteredPlacesCountQueryVariables>;
export const ReportInaccuracyDocument = gql`
    mutation ReportInaccuracy($placeId: String!, $placeName: String!, $message: String!, $captchaToken: String) {
  reportInaccuracy(
    placeId: $placeId
    placeName: $placeName
    message: $message
    captchaToken: $captchaToken
  ) {
    success
    placeName
  }
}
    `;
export type ReportInaccuracyMutationFn = Apollo.MutationFunction<ReportInaccuracyMutation, ReportInaccuracyMutationVariables>;

/**
 * __useReportInaccuracyMutation__
 *
 * To run a mutation, you first call `useReportInaccuracyMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useReportInaccuracyMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [reportInaccuracyMutation, { data, loading, error }] = useReportInaccuracyMutation({
 *   variables: {
 *      placeId: // value for 'placeId'
 *      placeName: // value for 'placeName'
 *      message: // value for 'message'
 *      captchaToken: // value for 'captchaToken'
 *   },
 * });
 */
export function useReportInaccuracyMutation(baseOptions?: Apollo.MutationHookOptions<ReportInaccuracyMutation, ReportInaccuracyMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<ReportInaccuracyMutation, ReportInaccuracyMutationVariables>(ReportInaccuracyDocument, options);
      }
export type ReportInaccuracyMutationHookResult = ReturnType<typeof useReportInaccuracyMutation>;
export type ReportInaccuracyMutationResult = Apollo.MutationResult<ReportInaccuracyMutation>;
export type ReportInaccuracyMutationOptions = Apollo.BaseMutationOptions<ReportInaccuracyMutation, ReportInaccuracyMutationVariables>;
export const AddRatingDocument = gql`
    mutation AddRating($placeId: ID!, $rating: Float!, $guestId: String, $guestSecret: String) {
  addRating(
    placeId: $placeId
    rating: $rating
    guestId: $guestId
    guestSecret: $guestSecret
  ) {
    averageRating
    ratingCount
    reviewId
    userRating
  }
}
    `;
export type AddRatingMutationFn = Apollo.MutationFunction<AddRatingMutation, AddRatingMutationVariables>;

/**
 * __useAddRatingMutation__
 *
 * To run a mutation, you first call `useAddRatingMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useAddRatingMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [addRatingMutation, { data, loading, error }] = useAddRatingMutation({
 *   variables: {
 *      placeId: // value for 'placeId'
 *      rating: // value for 'rating'
 *      guestId: // value for 'guestId'
 *      guestSecret: // value for 'guestSecret'
 *   },
 * });
 */
export function useAddRatingMutation(baseOptions?: Apollo.MutationHookOptions<AddRatingMutation, AddRatingMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<AddRatingMutation, AddRatingMutationVariables>(AddRatingDocument, options);
      }
export type AddRatingMutationHookResult = ReturnType<typeof useAddRatingMutation>;
export type AddRatingMutationResult = Apollo.MutationResult<AddRatingMutation>;
export type AddRatingMutationOptions = Apollo.BaseMutationOptions<AddRatingMutation, AddRatingMutationVariables>;
export const AddTextReviewDocument = gql`
    mutation AddTextReview($placeId: ID!, $text: String!, $guestId: String, $guestSecret: String) {
  addTextReview(
    placeId: $placeId
    text: $text
    guestId: $guestId
    guestSecret: $guestSecret
  ) {
    reviewId
    text
  }
}
    `;
export type AddTextReviewMutationFn = Apollo.MutationFunction<AddTextReviewMutation, AddTextReviewMutationVariables>;

/**
 * __useAddTextReviewMutation__
 *
 * To run a mutation, you first call `useAddTextReviewMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useAddTextReviewMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [addTextReviewMutation, { data, loading, error }] = useAddTextReviewMutation({
 *   variables: {
 *      placeId: // value for 'placeId'
 *      text: // value for 'text'
 *      guestId: // value for 'guestId'
 *      guestSecret: // value for 'guestSecret'
 *   },
 * });
 */
export function useAddTextReviewMutation(baseOptions?: Apollo.MutationHookOptions<AddTextReviewMutation, AddTextReviewMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<AddTextReviewMutation, AddTextReviewMutationVariables>(AddTextReviewDocument, options);
      }
export type AddTextReviewMutationHookResult = ReturnType<typeof useAddTextReviewMutation>;
export type AddTextReviewMutationResult = Apollo.MutationResult<AddTextReviewMutation>;
export type AddTextReviewMutationOptions = Apollo.BaseMutationOptions<AddTextReviewMutation, AddTextReviewMutationVariables>;
export const UploadReviewImageDocument = gql`
    mutation UploadReviewImage($reviewId: ID!, $fileBuffer: String!, $guestId: String, $guestSecret: String) {
  uploadReviewImage(
    reviewId: $reviewId
    fileBuffer: $fileBuffer
    guestId: $guestId
    guestSecret: $guestSecret
  ) {
    photoNumbers
  }
}
    `;
export type UploadReviewImageMutationFn = Apollo.MutationFunction<UploadReviewImageMutation, UploadReviewImageMutationVariables>;

/**
 * __useUploadReviewImageMutation__
 *
 * To run a mutation, you first call `useUploadReviewImageMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useUploadReviewImageMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [uploadReviewImageMutation, { data, loading, error }] = useUploadReviewImageMutation({
 *   variables: {
 *      reviewId: // value for 'reviewId'
 *      fileBuffer: // value for 'fileBuffer'
 *      guestId: // value for 'guestId'
 *      guestSecret: // value for 'guestSecret'
 *   },
 * });
 */
export function useUploadReviewImageMutation(baseOptions?: Apollo.MutationHookOptions<UploadReviewImageMutation, UploadReviewImageMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<UploadReviewImageMutation, UploadReviewImageMutationVariables>(UploadReviewImageDocument, options);
      }
export type UploadReviewImageMutationHookResult = ReturnType<typeof useUploadReviewImageMutation>;
export type UploadReviewImageMutationResult = Apollo.MutationResult<UploadReviewImageMutation>;
export type UploadReviewImageMutationOptions = Apollo.BaseMutationOptions<UploadReviewImageMutation, UploadReviewImageMutationVariables>;
export const DeleteReviewPhotoDocument = gql`
    mutation DeleteReviewPhoto($reviewId: ID!, $photoNumber: Int!) {
  deleteReviewPhoto(reviewId: $reviewId, photoNumber: $photoNumber) {
    reviewId
    photoNumbers
  }
}
    `;
export type DeleteReviewPhotoMutationFn = Apollo.MutationFunction<DeleteReviewPhotoMutation, DeleteReviewPhotoMutationVariables>;

/**
 * __useDeleteReviewPhotoMutation__
 *
 * To run a mutation, you first call `useDeleteReviewPhotoMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useDeleteReviewPhotoMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [deleteReviewPhotoMutation, { data, loading, error }] = useDeleteReviewPhotoMutation({
 *   variables: {
 *      reviewId: // value for 'reviewId'
 *      photoNumber: // value for 'photoNumber'
 *   },
 * });
 */
export function useDeleteReviewPhotoMutation(baseOptions?: Apollo.MutationHookOptions<DeleteReviewPhotoMutation, DeleteReviewPhotoMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<DeleteReviewPhotoMutation, DeleteReviewPhotoMutationVariables>(DeleteReviewPhotoDocument, options);
      }
export type DeleteReviewPhotoMutationHookResult = ReturnType<typeof useDeleteReviewPhotoMutation>;
export type DeleteReviewPhotoMutationResult = Apollo.MutationResult<DeleteReviewPhotoMutation>;
export type DeleteReviewPhotoMutationOptions = Apollo.BaseMutationOptions<DeleteReviewPhotoMutation, DeleteReviewPhotoMutationVariables>;
export const DeleteReviewDocument = gql`
    mutation DeleteReview($reviewId: ID!, $deleteOptions: String!) {
  deleteReview(reviewId: $reviewId, deleteOptions: $deleteOptions) {
    reviewId
    averageRating
    ratingCount
  }
}
    `;
export type DeleteReviewMutationFn = Apollo.MutationFunction<DeleteReviewMutation, DeleteReviewMutationVariables>;

/**
 * __useDeleteReviewMutation__
 *
 * To run a mutation, you first call `useDeleteReviewMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useDeleteReviewMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [deleteReviewMutation, { data, loading, error }] = useDeleteReviewMutation({
 *   variables: {
 *      reviewId: // value for 'reviewId'
 *      deleteOptions: // value for 'deleteOptions'
 *   },
 * });
 */
export function useDeleteReviewMutation(baseOptions?: Apollo.MutationHookOptions<DeleteReviewMutation, DeleteReviewMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<DeleteReviewMutation, DeleteReviewMutationVariables>(DeleteReviewDocument, options);
      }
export type DeleteReviewMutationHookResult = ReturnType<typeof useDeleteReviewMutation>;
export type DeleteReviewMutationResult = Apollo.MutationResult<DeleteReviewMutation>;
export type DeleteReviewMutationOptions = Apollo.BaseMutationOptions<DeleteReviewMutation, DeleteReviewMutationVariables>;
export const PlaceReviewsDocument = gql`
    query PlaceReviews($placeId: ID!) {
  placeReviews(placeId: $placeId) {
    id
    reviews {
      id
      text
      userId
      userName
      userAvatar
      createdAt
      userRating
      characteristics
      isOwnReview
      photoNumbers
      isGoogleReview
    }
  }
}
    `;

/**
 * __usePlaceReviewsQuery__
 *
 * To run a query within a React component, call `usePlaceReviewsQuery` and pass it any options that fit your needs.
 * When your component renders, `usePlaceReviewsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = usePlaceReviewsQuery({
 *   variables: {
 *      placeId: // value for 'placeId'
 *   },
 * });
 */
export function usePlaceReviewsQuery(baseOptions: Apollo.QueryHookOptions<PlaceReviewsQuery, PlaceReviewsQueryVariables> & ({ variables: PlaceReviewsQueryVariables; skip?: boolean; } | { skip: boolean; }) ) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<PlaceReviewsQuery, PlaceReviewsQueryVariables>(PlaceReviewsDocument, options);
      }
export function usePlaceReviewsLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<PlaceReviewsQuery, PlaceReviewsQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<PlaceReviewsQuery, PlaceReviewsQueryVariables>(PlaceReviewsDocument, options);
        }
export function usePlaceReviewsSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<PlaceReviewsQuery, PlaceReviewsQueryVariables>) {
          const options = baseOptions === Apollo.skipToken ? baseOptions : {...defaultOptions, ...baseOptions}
          return Apollo.useSuspenseQuery<PlaceReviewsQuery, PlaceReviewsQueryVariables>(PlaceReviewsDocument, options);
        }
export type PlaceReviewsQueryHookResult = ReturnType<typeof usePlaceReviewsQuery>;
export type PlaceReviewsLazyQueryHookResult = ReturnType<typeof usePlaceReviewsLazyQuery>;
export type PlaceReviewsSuspenseQueryHookResult = ReturnType<typeof usePlaceReviewsSuspenseQuery>;
export type PlaceReviewsQueryResult = Apollo.QueryResult<PlaceReviewsQuery, PlaceReviewsQueryVariables>;
export const UserReviewActivityDocument = gql`
    query UserReviewActivity {
  userReviewActivity {
    id
    userRating: rating
    text: reviewText
    photoNumbers
    characteristics
    createdAt
    placeId
    placeName
    placeAddress
    placeImage
  }
}
    `;

/**
 * __useUserReviewActivityQuery__
 *
 * To run a query within a React component, call `useUserReviewActivityQuery` and pass it any options that fit your needs.
 * When your component renders, `useUserReviewActivityQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useUserReviewActivityQuery({
 *   variables: {
 *   },
 * });
 */
export function useUserReviewActivityQuery(baseOptions?: Apollo.QueryHookOptions<UserReviewActivityQuery, UserReviewActivityQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<UserReviewActivityQuery, UserReviewActivityQueryVariables>(UserReviewActivityDocument, options);
      }
export function useUserReviewActivityLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<UserReviewActivityQuery, UserReviewActivityQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<UserReviewActivityQuery, UserReviewActivityQueryVariables>(UserReviewActivityDocument, options);
        }
export function useUserReviewActivitySuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<UserReviewActivityQuery, UserReviewActivityQueryVariables>) {
          const options = baseOptions === Apollo.skipToken ? baseOptions : {...defaultOptions, ...baseOptions}
          return Apollo.useSuspenseQuery<UserReviewActivityQuery, UserReviewActivityQueryVariables>(UserReviewActivityDocument, options);
        }
export type UserReviewActivityQueryHookResult = ReturnType<typeof useUserReviewActivityQuery>;
export type UserReviewActivityLazyQueryHookResult = ReturnType<typeof useUserReviewActivityLazyQuery>;
export type UserReviewActivitySuspenseQueryHookResult = ReturnType<typeof useUserReviewActivitySuspenseQuery>;
export type UserReviewActivityQueryResult = Apollo.QueryResult<UserReviewActivityQuery, UserReviewActivityQueryVariables>;
export const UpdatePersonalDataDocument = gql`
    mutation UpdatePersonalData($userId: ID!, $displayName: String, $email: String) {
  updatePersonalData(userId: $userId, displayName: $displayName, email: $email) {
    success
    pendingEmail
  }
}
    `;
export type UpdatePersonalDataMutationFn = Apollo.MutationFunction<UpdatePersonalDataMutation, UpdatePersonalDataMutationVariables>;

/**
 * __useUpdatePersonalDataMutation__
 *
 * To run a mutation, you first call `useUpdatePersonalDataMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useUpdatePersonalDataMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [updatePersonalDataMutation, { data, loading, error }] = useUpdatePersonalDataMutation({
 *   variables: {
 *      userId: // value for 'userId'
 *      displayName: // value for 'displayName'
 *      email: // value for 'email'
 *   },
 * });
 */
export function useUpdatePersonalDataMutation(baseOptions?: Apollo.MutationHookOptions<UpdatePersonalDataMutation, UpdatePersonalDataMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<UpdatePersonalDataMutation, UpdatePersonalDataMutationVariables>(UpdatePersonalDataDocument, options);
      }
export type UpdatePersonalDataMutationHookResult = ReturnType<typeof useUpdatePersonalDataMutation>;
export type UpdatePersonalDataMutationResult = Apollo.MutationResult<UpdatePersonalDataMutation>;
export type UpdatePersonalDataMutationOptions = Apollo.BaseMutationOptions<UpdatePersonalDataMutation, UpdatePersonalDataMutationVariables>;
export const SetNewPasswordDocument = gql`
    mutation SetNewPassword($userId: ID!, $oldPassword: String, $newPassword: String!) {
  setNewPassword(
    userId: $userId
    oldPassword: $oldPassword
    newPassword: $newPassword
  ) {
    success
  }
}
    `;
export type SetNewPasswordMutationFn = Apollo.MutationFunction<SetNewPasswordMutation, SetNewPasswordMutationVariables>;

/**
 * __useSetNewPasswordMutation__
 *
 * To run a mutation, you first call `useSetNewPasswordMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useSetNewPasswordMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [setNewPasswordMutation, { data, loading, error }] = useSetNewPasswordMutation({
 *   variables: {
 *      userId: // value for 'userId'
 *      oldPassword: // value for 'oldPassword'
 *      newPassword: // value for 'newPassword'
 *   },
 * });
 */
export function useSetNewPasswordMutation(baseOptions?: Apollo.MutationHookOptions<SetNewPasswordMutation, SetNewPasswordMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<SetNewPasswordMutation, SetNewPasswordMutationVariables>(SetNewPasswordDocument, options);
      }
export type SetNewPasswordMutationHookResult = ReturnType<typeof useSetNewPasswordMutation>;
export type SetNewPasswordMutationResult = Apollo.MutationResult<SetNewPasswordMutation>;
export type SetNewPasswordMutationOptions = Apollo.BaseMutationOptions<SetNewPasswordMutation, SetNewPasswordMutationVariables>;
export const UploadAvatarDocument = gql`
    mutation UploadAvatar($userId: ID!, $fileBuffer: String!, $fileName: String!) {
  uploadAvatar(userId: $userId, fileBuffer: $fileBuffer, fileName: $fileName) {
    success
    fileId
    avatarUrl
  }
}
    `;
export type UploadAvatarMutationFn = Apollo.MutationFunction<UploadAvatarMutation, UploadAvatarMutationVariables>;

/**
 * __useUploadAvatarMutation__
 *
 * To run a mutation, you first call `useUploadAvatarMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useUploadAvatarMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [uploadAvatarMutation, { data, loading, error }] = useUploadAvatarMutation({
 *   variables: {
 *      userId: // value for 'userId'
 *      fileBuffer: // value for 'fileBuffer'
 *      fileName: // value for 'fileName'
 *   },
 * });
 */
export function useUploadAvatarMutation(baseOptions?: Apollo.MutationHookOptions<UploadAvatarMutation, UploadAvatarMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<UploadAvatarMutation, UploadAvatarMutationVariables>(UploadAvatarDocument, options);
      }
export type UploadAvatarMutationHookResult = ReturnType<typeof useUploadAvatarMutation>;
export type UploadAvatarMutationResult = Apollo.MutationResult<UploadAvatarMutation>;
export type UploadAvatarMutationOptions = Apollo.BaseMutationOptions<UploadAvatarMutation, UploadAvatarMutationVariables>;
export const DeleteAvatarDocument = gql`
    mutation DeleteAvatar {
  deleteAvatar {
    success
  }
}
    `;
export type DeleteAvatarMutationFn = Apollo.MutationFunction<DeleteAvatarMutation, DeleteAvatarMutationVariables>;

/**
 * __useDeleteAvatarMutation__
 *
 * To run a mutation, you first call `useDeleteAvatarMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useDeleteAvatarMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [deleteAvatarMutation, { data, loading, error }] = useDeleteAvatarMutation({
 *   variables: {
 *   },
 * });
 */
export function useDeleteAvatarMutation(baseOptions?: Apollo.MutationHookOptions<DeleteAvatarMutation, DeleteAvatarMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<DeleteAvatarMutation, DeleteAvatarMutationVariables>(DeleteAvatarDocument, options);
      }
export type DeleteAvatarMutationHookResult = ReturnType<typeof useDeleteAvatarMutation>;
export type DeleteAvatarMutationResult = Apollo.MutationResult<DeleteAvatarMutation>;
export type DeleteAvatarMutationOptions = Apollo.BaseMutationOptions<DeleteAvatarMutation, DeleteAvatarMutationVariables>;
export const DeleteAccountDocument = gql`
    mutation DeleteAccount {
  deleteAccount {
    success
  }
}
    `;
export type DeleteAccountMutationFn = Apollo.MutationFunction<DeleteAccountMutation, DeleteAccountMutationVariables>;

/**
 * __useDeleteAccountMutation__
 *
 * To run a mutation, you first call `useDeleteAccountMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useDeleteAccountMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [deleteAccountMutation, { data, loading, error }] = useDeleteAccountMutation({
 *   variables: {
 *   },
 * });
 */
export function useDeleteAccountMutation(baseOptions?: Apollo.MutationHookOptions<DeleteAccountMutation, DeleteAccountMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<DeleteAccountMutation, DeleteAccountMutationVariables>(DeleteAccountDocument, options);
      }
export type DeleteAccountMutationHookResult = ReturnType<typeof useDeleteAccountMutation>;
export type DeleteAccountMutationResult = Apollo.MutationResult<DeleteAccountMutation>;
export type DeleteAccountMutationOptions = Apollo.BaseMutationOptions<DeleteAccountMutation, DeleteAccountMutationVariables>;