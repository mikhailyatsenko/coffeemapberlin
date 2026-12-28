import { UserReviewActivity } from 'features/UserReviewActivity';
import { PRIVATE_PAGE_TAGS } from 'shared/lib/pageTags';
import { PageHead } from 'shared/ui/PageHead';

export const MyReviews = () => {
  return (
    <>
      <PageHead tags={PRIVATE_PAGE_TAGS.myReviews} />
      <UserReviewActivity />
    </>
  );
};
