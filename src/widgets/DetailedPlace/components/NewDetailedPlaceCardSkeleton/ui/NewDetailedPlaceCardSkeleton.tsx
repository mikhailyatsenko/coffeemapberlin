import clsx from 'clsx';
import pageCls from '../../../ui/DetailedPlace.module.scss';
import { RateBlockPlaceholder } from '../../RateBlockPlaceholder';
import cls from './NewDetailedPlaceCardSkeleton.module.scss';

const Lines = ({ widths }: { widths: string[] }) => (
  <div className={clsx(pageCls.block, cls.lines)}>
    {widths.map((width, index) => (
      <div key={index} className={clsx(cls.shimmer, cls.line)} style={{ width }} />
    ))}
  </div>
);

/** The Place page while its Place loads: the same grid, so that nothing moves when the content comes. */
export const NewDetailedPlaceCardSkeleton = () => (
  <div className={pageCls.page}>
    <header className={pageCls.top}>
      <div className={clsx(pageCls.placePhoto, cls.shimmer)} />
      <div className={clsx(pageCls.facts, cls.lines)}>
        <div className={clsx(cls.shimmer, cls.title)} />
        {['60%', '45%', '70%'].map((width) => (
          <div key={width} className={clsx(cls.shimmer, cls.line)} style={{ width }} />
        ))}
      </div>
      <div className={pageCls.rateBlock}>
        <RateBlockPlaceholder />
      </div>
    </header>
    <div className={pageCls.layout}>
      <aside className={pageCls.info}>
        <Lines widths={['40%', '100%', '70%', '50%', '100%', '100%', '100%']} />
        <Lines widths={['35%', '100%', '60%']} />
      </aside>
      <main className={pageCls.main}>
        <Lines widths={['30%', '100%', '80%', '60%', '100%', '80%', '100%', '60%']} />
      </main>
    </div>
  </div>
);
