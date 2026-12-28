import './index.scss';
import './shared/styles/theme.css';

import { ApolloProvider } from '@apollo/client';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './app/App';
import { client } from './shared/config/apolloClient';
import { markHtmlTags } from './shared/lib/htmlTags';

markHtmlTags(window.location.pathname);

ReactDOM.createRoot(document.getElementById('root')!).render(
  <ApolloProvider client={client}>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </ApolloProvider>,
);
