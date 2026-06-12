import heapq


def optimize_signals(vehicle_counts: dict, total_cycle: int = 120) -> dict:
    """
    Greedy Algorithm: Allocate green light time proportional to vehicle count.

    Greedy choice: The road with the most vehicles always gets served first
    and receives proportionally more time. This is provably optimal because
    serving the largest queue minimizes total vehicle wait time (local optimal
    = global optimal).

    Time Complexity:
        Best Case:  O(n log n)  — heapify is O(n), n pops each O(log n)
        Average:    O(n log n)
        Worst Case: O(n log n)  — structure is always the same

    Space Complexity: O(n)

    Args:
        vehicle_counts: dict mapping road name to vehicle count
        total_cycle: total signal cycle duration in seconds (default 120)

    Returns:
        dict with timings, total_cycle, analysis metadata
    """
    if not vehicle_counts:
        return {'timings': {}, 'total_cycle': total_cycle}

    total_vehicles = sum(vehicle_counts.values())

    if total_vehicles == 0:
        equal_time = total_cycle // len(vehicle_counts)
        return {
            'timings': {road: equal_time for road in vehicle_counts},
            'total_cycle': total_cycle,
            'vehicle_counts': vehicle_counts,
            'complexity': 'O(n log n)',
            'note': 'No vehicles — equal distribution applied'
        }

    # Build max-heap by negating values (heapq is a min-heap)
    # heapify is O(n)
    heap = [(-count, road) for road, count in vehicle_counts.items()]
    heapq.heapify(heap)

    timings = {}
    remaining_time = total_cycle
    remaining_vehicles = total_vehicles

    while heap:
        neg_count, road = heapq.heappop(heap)  # O(log n) per pop
        count = -neg_count

        if remaining_vehicles == 0:
            timings[road] = 10
            continue

        # Greedy allocation: proportional to vehicle count, minimum 10 seconds
        allocated = max(10, int((count / remaining_vehicles) * remaining_time))
        timings[road] = allocated
        remaining_time -= allocated
        remaining_vehicles -= count

    # Build sorted order for frontend display (highest to lowest time)
    sorted_timings = dict(sorted(timings.items(), key=lambda x: -x[1]))

    return {
        'timings': sorted_timings,
        'total_cycle': total_cycle,
        'vehicle_counts': vehicle_counts,
        'winning_road': max(timings, key=timings.get),
        'complexity': 'O(n log n)',
        'best_case': 'O(n log n)',
        'average_case': 'O(n log n)',
        'worst_case': 'O(n log n)',
        'space_complexity': 'O(n)'
    }
