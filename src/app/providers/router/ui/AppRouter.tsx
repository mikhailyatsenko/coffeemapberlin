import { Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import { PendingPageHead } from 'shared/ui/PageHead';
import { routeConfig } from '../lib/routeConfig/routeConfig';

export const AppRouter = () => {
  return (
    <Routes>
      {Object.entries(routeConfig).map(([key, { element, path }]) => {
        return (
          <Route
            key={key}
            path={path}
            element={
              <div className="page-wrapper">
                {/* The key makes a boundary per route: a shared one would keep the last page, hidden but with its
                    head tags, while the next page's code loads. */}
                <Suspense key={key} fallback={<PendingPageHead />}>
                  {element}
                </Suspense>
              </div>
            }
          />
        );
      })}
    </Routes>
  );
};
