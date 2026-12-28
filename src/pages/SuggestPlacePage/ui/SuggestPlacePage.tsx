import { SIMPLE_PAGE_TAGS } from 'shared/lib/pageTags';
import { PageHead } from 'shared/ui/PageHead';
import { SuggestionThanks } from '../components/SuggestionThanks';
import { SuggestPlaceForm } from '../components/SuggestPlaceForm';
import { useSubmitPlaceSuggestion } from '../model/useSubmitPlaceSuggestion';
import cls from './SuggestPlacePage.module.scss';

export const SuggestPlacePage = () => {
  const { suggester, submit, submitted, errorMessage, photoUpload, retryPhoto } = useSubmitPlaceSuggestion();

  return (
    <main className={cls.SuggestPlacePage}>
      <PageHead tags={SIMPLE_PAGE_TAGS.suggest} />
      <div className={cls.photoPanel}>
        <div>
          <h1>Suggest a Place</h1>
          {!submitted && (
            <p className={cls.subtitle}>Know a good Place that isn&apos;t on the map yet? Tell us about it.</p>
          )}
        </div>
      </div>
      <div className={cls.formPanel}>
        <div className={cls.formColumn}>
          {submitted ? (
            <SuggestionThanks
              willEmail={submitted.willEmail}
              photos={photoUpload.photos}
              isUploading={photoUpload.isUploading}
              onRetryPhoto={retryPhoto}
            />
          ) : (
            <SuggestPlaceForm
              suggester={suggester}
              onSubmit={submit}
              errorMessage={errorMessage}
              photoUpload={photoUpload}
            />
          )}
        </div>
      </div>
    </main>
  );
};
