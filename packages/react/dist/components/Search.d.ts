import * as React from 'react';
export interface SearchItem {
    title: string;
    subtitle?: string;
}
export interface SearchProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onSelect'> {
    items?: SearchItem[];
    placeholder?: string;
    onSelect?: (item: SearchItem) => void;
}
export declare const Search: React.FC<SearchProps>;
export default Search;
//# sourceMappingURL=Search.d.ts.map