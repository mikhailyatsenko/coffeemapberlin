import { useState } from 'react';
import { client } from 'shared/config/apolloClient';
import { useSignInWithEmailMutation } from 'shared/generated/graphql';
import { checkAuth } from 'shared/stores/auth';
import { sendDeletions } from 'shared/stores/pendingDeletions';
import { revalidatePlaces } from 'shared/stores/places';
import { type SignInWithEmailData, type SignInWithEmailProps } from '../types';

/** Signs in and has the whole site load again for this User. */
export const useSignInWithEmail = ({
  hideAuthModal,
  setError,
}: Pick<SignInWithEmailProps, 'hideAuthModal' | 'setError'>) => {
  const [signInWithEmail] = useSignInWithEmailMutation();
  const [isLoading, setIsLoading] = useState(false);

  const signIn = async ({ email, password }: SignInWithEmailData) => {
    try {
      setIsLoading(true);
      // Still as the Guest: once signed in, the Review isn't the Guest's to delete.
      await sendDeletions();
      const response = await signInWithEmail({ variables: { email, password } });
      if (response) {
        await checkAuth();
        if (hideAuthModal) {
          hideAuthModal();
        }
        await client.resetStore();
        revalidatePlaces();
      }
    } catch (err) {
      setError(err instanceof Error ? err : new Error('An unknown error occurred during sign in'));
    } finally {
      setIsLoading(false);
    }
  };

  return { signIn, isLoading };
};
