import { Link } from 'react-router-dom';
import { COLLECTION_LINK_STATE } from '../../../constants';
import { type Suggestion } from '../../../types';
import { ChipList, ChipRow, ChipTitle } from '../../ChipRow';

interface SearchSuggestionsProps {
  suggestions: Suggestion[];
  onNeighborhood: (name: string) => void;
}

/** The Neighborhoods and Collections that the text in Search names, in the row of chips. */
export const SearchSuggestions = ({ suggestions, onNeighborhood }: SearchSuggestionsProps) => (
  <ChipRow label="Search suggestions" contentKey={suggestions.map(({ label }) => label).join('\n')}>
    <ChipTitle>
      <p>Try</p>
    </ChipTitle>
    <ChipList>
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
    </ChipList>
  </ChipRow>
);
