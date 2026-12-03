import { jsx as _jsx } from "react/jsx-runtime";
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { Timeline } from '../components/Timeline.js';
describe('Timeline Component', () => {
    const items = [
        { title: 'Created', description: 'Issue was created', timestamp: '2h ago' },
        { title: 'In Progress', variant: 'warning' },
        { title: 'Completed', variant: 'success' },
    ];
    test('renders all items', () => {
        render(_jsx(Timeline, { items: items }));
        expect(screen.getByText('Created')).toBeInTheDocument();
        expect(screen.getByText('In Progress')).toBeInTheDocument();
        expect(screen.getByText('Completed')).toBeInTheDocument();
    });
    test('renders descriptions and timestamps', () => {
        render(_jsx(Timeline, { items: items }));
        expect(screen.getByText('Issue was created')).toBeInTheDocument();
        expect(screen.getByText('2h ago')).toBeInTheDocument();
    });
    test('applies variant class', () => {
        const { container } = render(_jsx(Timeline, { items: items }));
        const timelineItems = container.querySelectorAll('.cn-timeline-item');
        expect(timelineItems[0]).toHaveClass('default');
        expect(timelineItems[1]).toHaveClass('warning');
        expect(timelineItems[2]).toHaveClass('success');
    });
});
//# sourceMappingURL=Timeline.test.js.map