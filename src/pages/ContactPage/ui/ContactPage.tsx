import { SendContactForm } from 'features/SendContactForm/';
import { SIMPLE_PAGE_TAGS } from 'shared/lib/pageTags';
import { PageHead } from 'shared/ui/PageHead';
import cls from './ContactPage.module.scss';

const ContactPage = () => {
  return (
    <div className={cls.ContactPage}>
      <PageHead tags={SIMPLE_PAGE_TAGS.contacts} />
      <div className={cls.textContainer}>
        <div>
          <h1>Let&apos;s get in touch!</h1>
          <p className={cls.description}>We&apos;re open for any suggestion or just to have a chat</p>
        </div>
      </div>
      <div className={cls.formContainer}>
        <SendContactForm />
      </div>
    </div>
  );
};

export default ContactPage;
