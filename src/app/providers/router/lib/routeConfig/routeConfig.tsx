import { type ReactNode } from 'react';
import { AboutPage } from 'pages/AboutPage';
import { AccountSettingsPage } from 'pages/AccountSettingsPage';
import { CollectionPage } from 'pages/CollectionPage';
import { ConfirmEmailPage } from 'pages/ConfirmEmailPage';
import { ContactPage } from 'pages/ContactPage';
import { DisclaimerPage } from 'pages/DisclaimerPage';
import { JournalArticlePage } from 'pages/JournalArticlePage';
import { JournalPage } from 'pages/JournalPage';
import { LoginPage } from 'pages/LoginPage';
import { MainPage } from 'pages/MainPage';
import { MyReviews } from 'pages/MyReviews';
import { NeighborhoodPage } from 'pages/NeighborhoodPage';
import { NotFoundPage } from 'pages/NotFoundPage';
import { PlacePage } from 'pages/PlacePage';
import { PrivacyPolicyPage } from 'pages/PrivacyPolicyPage';
import { ResetPasswordPage } from 'pages/ResetPasswordPage';
import { SuggestionReviewPage } from 'pages/SuggestionReviewPage';
import { SuggestPlacePage } from 'pages/SuggestPlacePage';
import { AppRoutes, RoutePaths } from 'shared/constants';
import { PrivateRoute } from '../../ui/PrivateRoute';

export interface AppRouteConfig {
  path: string;
  element: ReactNode;
  children?: AppRouteConfig[];
}

export const routeConfig: Partial<Record<AppRoutes, AppRouteConfig>> = {
  [AppRoutes.MAIN]: {
    path: RoutePaths.main,
    element: <MainPage />,
  },
  [AppRoutes.ABOUT]: {
    path: RoutePaths.about,
    element: <AboutPage />,
  },
  [AppRoutes.JOURNAL]: {
    path: RoutePaths.journal,
    element: <JournalPage />,
  },
  [AppRoutes.JOURNAL_ARTICLE]: {
    path: RoutePaths.journalArticle,
    element: <JournalArticlePage notFound={<NotFoundPage />} />,
  },
  [AppRoutes.CONTACTS]: {
    path: RoutePaths.contacts,
    element: <ContactPage />,
  },
  [AppRoutes.MY_REVIEWS]: {
    path: RoutePaths.myReviews,
    element: (
      <PrivateRoute>
        <MyReviews />
      </PrivateRoute>
    ),
  },
  [AppRoutes.PROFILE]: {
    path: RoutePaths.profile,
    element: (
      <PrivateRoute>
        <AccountSettingsPage />
      </PrivateRoute>
    ),
  },
  [AppRoutes.LOGIN]: {
    path: RoutePaths.login,
    element: <LoginPage />,
  },
  [AppRoutes.CONFIRM_EMAIL]: {
    path: RoutePaths.confirmEmail,
    element: <ConfirmEmailPage />,
  },
  [AppRoutes.RESET_PASSWORD]: {
    path: RoutePaths.resetPassword,
    element: <ResetPasswordPage />,
  },
  [AppRoutes.PRIVACY]: {
    path: RoutePaths.privacy,
    element: <PrivacyPolicyPage />,
  },
  [AppRoutes.DISCLAIMER]: {
    path: RoutePaths.disclaimer,
    element: <DisclaimerPage />,
  },
  [AppRoutes.PLACE_DETAILS]: {
    path: RoutePaths.placePage,
    element: <PlacePage notFound={<NotFoundPage />} />,
  },
  [AppRoutes.NEIGHBORHOOD]: {
    path: RoutePaths.neighborhood,
    element: <NeighborhoodPage notFound={<NotFoundPage />} />,
  },
  [AppRoutes.COLLECTION]: {
    path: RoutePaths.collection,
    element: <CollectionPage notFound={<NotFoundPage />} />,
  },
  [AppRoutes.SUGGEST_PLACE]: {
    path: RoutePaths.suggestPlace,
    element: <SuggestPlacePage />,
  },
  [AppRoutes.SUGGESTION_REVIEW]: {
    path: RoutePaths.suggestionReview,
    element: <SuggestionReviewPage />,
  },
  [AppRoutes.NOT_FOUND]: {
    path: RoutePaths.not_found,
    element: <NotFoundPage />,
  },
};
