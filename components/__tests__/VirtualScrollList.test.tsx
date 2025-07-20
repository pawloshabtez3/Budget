import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { VirtualScrollList } from '../VirtualScrollList';

describe('VirtualScrollList Component', () => {
  const mockItems = Array.from({ length: 1000 }, (_, i) => ({
    id: i,
    name: `Item ${i}`,
    value: i * 10
  }));

  const mockRenderItem = vi.fn((item: any, index: number) => (
    <div key={item.id} data-testid={`item-${item.id}`}>
      {item.name} - {item.value}
    </div>
  ));

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders virtual scroll container', () => {
    const { container } = render(
      <VirtualScrollList
        items={mockItems.slice(0, 10)}
        itemHeight={50}
        containerHeight={300}
        renderItem={mockRenderItem}
      />
    );

    expect(container.firstChild).toBeInTheDocument();
    expect(container.firstChild).toHaveClass('overflow-auto');
  });

  it('renders only visible items initially', () => {
    render(
      <VirtualScrollList
        items={mockItems}
        itemHeight={50}
        containerHeight={300}
        renderItem={mockRenderItem}
      />
    );

    // Should render approximately 6-7 items (300px / 50px + overscan)
    const visibleItems = screen.getAllByTestId(/item-/);
    expect(visibleItems.length).toBeLessThan(20); // Much less than 1000
    expect(visibleItems.length).toBeGreaterThan(5);
  });

  it('calls renderItem with correct parameters', () => {
    render(
      <VirtualScrollList
        items={mockItems.slice(0, 10)}
        itemHeight={50}
        containerHeight={300}
        renderItem={mockRenderItem}
      />
    );

    expect(mockRenderItem).toHaveBeenCalledWith(
      expect.objectContaining({ id: 0, name: 'Item 0' }),
      0
    );
  });

  it('handles scroll events', () => {
    const { container } = render(
      <VirtualScrollList
        items={mockItems}
        itemHeight={50}
        containerHeight={300}
        renderItem={mockRenderItem}
      />
    );

    const scrollContainer = container.firstChild as HTMLElement;
    
    // Simulate scroll
    fireEvent.scroll(scrollContainer, { target: { scrollTop: 500 } });

    // Should render different items after scroll
    expect(mockRenderItem).toHaveBeenCalled();
  });

  it('calculates total height correctly', () => {
    const { container } = render(
      <VirtualScrollList
        items={mockItems}
        itemHeight={50}
        containerHeight={300}
        renderItem={mockRenderItem}
      />
    );

    const scrollContainer = container.firstChild as HTMLElement;
    const innerContainer = scrollContainer.firstChild as HTMLElement;
    
    // Total height should be items.length * itemHeight
    expect(innerContainer).toHaveStyle({ height: '50000px' }); // 1000 * 50
  });

  it('applies custom className', () => {
    const { container } = render(
      <VirtualScrollList
        items={mockItems.slice(0, 10)}
        itemHeight={50}
        containerHeight={300}
        renderItem={mockRenderItem}
        className="custom-scroll-class"
      />
    );

    expect(container.firstChild).toHaveClass('custom-scroll-class');
  });

  it('handles empty items array', () => {
    render(
      <VirtualScrollList
        items={[]}
        itemHeight={50}
        containerHeight={300}
        renderItem={mockRenderItem}
      />
    );

    expect(mockRenderItem).not.toHaveBeenCalled();
  });

  it('handles overscan correctly', () => {
    render(
      <VirtualScrollList
        items={mockItems}
        itemHeight={50}
        containerHeight={300}
        renderItem={mockRenderItem}
        overscan={10}
      />
    );

    // With higher overscan, should render more items
    const visibleItems = screen.getAllByTestId(/item-/);
    expect(visibleItems.length).toBeGreaterThan(15); // More items due to overscan
  });

  it('updates visible items when scrolled to bottom', () => {
    const { container } = render(
      <VirtualScrollList
        items={mockItems}
        itemHeight={50}
        containerHeight={300}
        renderItem={mockRenderItem}
      />
    );

    const scrollContainer = container.firstChild as HTMLElement;
    
    // Scroll to bottom
    fireEvent.scroll(scrollContainer, { 
      target: { scrollTop: 50000 - 300 } // Near bottom
    });

    // Should render items from the end of the list
    expect(screen.getByTestId('item-999')).toBeInTheDocument();
  });

  it('maintains performance with large datasets', () => {
    const largeDataset = Array.from({ length: 10000 }, (_, i) => ({
      id: i,
      name: `Item ${i}`,
      value: i
    }));

    const startTime = performance.now();
    
    render(
      <VirtualScrollList
        items={largeDataset}
        itemHeight={50}
        containerHeight={300}
        renderItem={mockRenderItem}
      />
    );

    const endTime = performance.now();
    
    // Should render quickly even with large dataset
    expect(endTime - startTime).toBeLessThan(100); // Less than 100ms
    
    // Should only render visible items, not all 10000
    const visibleItems = screen.getAllByTestId(/item-/);
    expect(visibleItems.length).toBeLessThan(50);
  });

  it('handles rapid scroll events efficiently', () => {
    const { container } = render(
      <VirtualScrollList
        items={mockItems}
        itemHeight={50}
        containerHeight={300}
        renderItem={mockRenderItem}
      />
    );

    const scrollContainer = container.firstChild as HTMLElement;
    
    // Simulate rapid scrolling
    for (let i = 0; i < 10; i++) {
      fireEvent.scroll(scrollContainer, { 
        target: { scrollTop: i * 100 } 
      });
    }

    // Should handle rapid scrolling without errors
    expect(screen.getAllByTestId(/item-/).length).toBeGreaterThan(0);
  });

  it('has proper container height', () => {
    const { container } = render(
      <VirtualScrollList
        items={mockItems.slice(0, 10)}
        itemHeight={50}
        containerHeight={400}
        renderItem={mockRenderItem}
      />
    );

    const scrollContainer = container.firstChild as HTMLElement;
    expect(scrollContainer).toHaveStyle({ height: '400px' });
  });

  it('positions items correctly with transform', () => {
    const { container } = render(
      <VirtualScrollList
        items={mockItems}
        itemHeight={50}
        containerHeight={300}
        renderItem={mockRenderItem}
      />
    );

    const scrollContainer = container.firstChild as HTMLElement;
    
    // Scroll down
    fireEvent.scroll(scrollContainer, { target: { scrollTop: 250 } });

    const innerContainer = scrollContainer.firstChild as HTMLElement;
    const itemsContainer = innerContainer.firstChild as HTMLElement;
    
    // Items container should have transform property
    const transform = itemsContainer.style.transform;
    expect(transform).toContain('translateY');
  });
});