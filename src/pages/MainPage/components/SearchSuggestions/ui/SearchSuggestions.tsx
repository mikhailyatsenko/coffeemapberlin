import { Link } from 'react-router-dom';
import { COLLECTION_LINK_STATE } from '../../../constants';
import { type Suggestion } from '../../../types';
import { ChipRow } from '../../ChipRow';

interface SearchSuggestionsProps {
  suggestions: Suggestion[];
  onNeighborhood: (name: string) => void;
}

/** The Neighborhoods and Collections that the text in Search names, in the row of chips. */
export const SearchSuggestions = ({ suggestions, onNeighborhood }: SearchSuggestionsProps) => (
  <ChipRow as="section" label="Search suggestions" title={<p>Try</p>}>
    {suggestions.map((suggestion) => (
      <li key={suggestion.label}>
        {suggestion.kind === 'collection' ? (
          <Link to={suggestion.path} state={COLLECTION_LINK_STATE}>
            {suggestion.label}
          </Link>
        ) : (
          <button
            type="button"
            onClick={() => {
              onNeighborhood(suggestion.name);
            }}
          >
            {suggestion.label}
          </button>
        )}
      </li>
    ))}
  </ChipRow>
);
