import { Account } from 'widgets/Account';
import { PRIVATE_PAGE_TAGS } from 'shared/lib/pageTags';
import { PageHead } from 'shared/ui/PageHead';
import cls from './AccountSettingsPage.module.scss';

export const AccountSettingsPage = () => {
  return (
    <div className="container">
      <PageHead tags={PRIVATE_PAGE_TAGS.profile} />
      <h1 className={cls.pageTitle}>Account Settings</h1>
      <Account />
    </div>
  );
};
