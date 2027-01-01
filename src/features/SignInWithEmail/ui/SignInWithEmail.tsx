import { yupResolver } from '@hookform/resolvers/yup';
import React from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { showRequestPasswordReset } from 'shared/stores/modal';
import { FormField } from 'shared/ui/FormField';
import { Loader } from 'shared/ui/Loader';
import { RegularButton } from 'shared/ui/RegularButton';
import { validationSchemaSignInWithEmail } from '../lib/validationSchema';
import { useSignInWithEmail } from '../model/useSignInWithEmail';
import { type SignInWithEmailData, type SignInWithEmailProps } from '../types';
import cls from './SignInWithEmail.module.scss';

export const SignInWithEmail = ({
  hideAuthModal,
  onSwitchToSignUp,
  continueWithSocial,
  setError,
}: SignInWithEmailProps) => {
  const { signIn, isLoading } = useSignInWithEmail({ hideAuthModal, setError });

  const form = useForm<SignInWithEmailData>({
    mode: 'onChange',
    resolver: yupResolver(validationSchemaSignInWithEmail),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const {
    handleSubmit,
    formState: { errors, isValid },
  } = form;

  return (
    <div className={cls.content}>
      {isLoading && <Loader />}
      <h2>Sign in</h2>
      <div className={cls.continueWithSocial}>
        {continueWithSocial?.map((social, idx) => <React.Fragment key={idx}>{social}</React.Fragment>)}
      </div>
      <div className={cls.or}>or</div>

      <FormProvider {...form}>
        <form className={cls.registerWithEmail} onSubmit={handleSubmit(signIn)}>
          <FormField fieldName="email" type="email" labelText="E-mail" error={errors.email?.message} />
          <FormField fieldName="password" type="password" labelText="Password" error={errors.password?.message} />

          <RegularButton type="submit" disabled={!isValid || isLoading}>
            Sign in
          </RegularButton>
        </form>
      </FormProvider>
      <div className={cls.forgotPassword}>
        <span
          onClick={() => {
            showRequestPasswordReset();
          }}
        >
          Forgot password?
        </span>
      </div>
      <div className={cls.noAccount}>
        No account?{' '}
        <span
          onClick={() => {
            onSwitchToSignUp();
          }}
        >
          Create one
        </span>
      </div>
    </div>
  );
};
