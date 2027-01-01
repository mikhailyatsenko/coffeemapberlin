import { useGoogleLogin } from '@react-oauth/google';
import { useState } from 'react';
import { client } from 'shared/config/apolloClient';
import { useLoginWithGoogleMutation } from 'shared/generated/graphql';
import { setUser } from 'shared/stores/auth';
import { hideModal, showSuccessfulSignUp } from 'shared/stores/modal';
import { sendDeletions } from 'shared/stores/pendingDeletions';
import { revalidatePlaces } from 'shared/stores/places';
import { mapLoginWithGoogleData } from '../mappers';
import { type UseWithGoogleProps } from '../types';

export const useWithGoogle = ({ setError }: UseWithGoogleProps) => {
  const [loginWithGoogle] = useLoginWithGoogleMutation();
  const [isLoading, setIsLoading] = useState(false);
  const continueWithGoogle = useGoogleLogin({
    flow: 'auth-code',
    // eslint-disable-next-line @typescript-eslint/no-misused-promises -- useGoogleLogin types onSuccess as sync; the promise is safe to drop because the handler catches its own errors
    onSuccess: async (tokenResponse) => {
      setIsLoading(true);
      try {
        setError(null);
        // Still as the Guest: once signed in, the Review isn't the Guest's to delete.
        await sendDeletions();
        const { data } = await loginWithGoogle({ variables: { code: tokenResponse.code } });
        if (data?.loginWithGoogle) {
          const user = mapLoginWithGoogleData(data);
          if (user) {
            await client.resetStore();
            revalidatePlaces();
            setUser(user);
            if (data.loginWithGoogle.isFirstLogin) {
              showSuccessfulSignUp();
            } else {
              hideModal();
            }
          }
        }
      } catch (err) {
        setError(err instanceof Error ? err : new Error('An unknown error occurred during login'));
      } finally {
        setIsLoading(false);
      }
    },
    onError: () => {
      setError(new Error('Google Login Error'));
    },
  });

  return { continueWithGoogle, isLoading };
};
