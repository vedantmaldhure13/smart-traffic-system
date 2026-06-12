import heapq
import math


def tsp_branch_bound(graph: dict, start: str) -> dict:
    """
    Travelling Salesman Problem via Branch and Bound (LC — Least Cost strategy).

    The patrol vehicle starts at 'start', visits every intersection exactly once,
    and returns to start with minimum total distance.

    Strategy: LC (Least Cost) — always expand the partial path with the lowest
    current cost first (using a min-heap). Prune any branch whose current cost
    already exceeds the best known complete tour.

    Time Complexity:
        Best Case:  O(n^2)          — aggressive pruning
        Average:    O(n^2 * 2^n)    — typical B&B with good pruning
        Worst Case: O(n!)           — no pruning possible (complete graph, equal weights)

    Space Complexity: O(n * 2^n) — heap entries

    Args:
        graph: adjacency dict
        start: starting intersection node

    Returns:
        dict with optimal path, cost, pruned branches, explored branches
    """
    nodes = list(graph.keys())
    n = len(nodes)
    best_cost = math.inf
    best_path = []
    pruned = 0
    explored = 0

    # Trace log for frontend display
    trace_log = []

    # Heap entry: (current_cost, path_so_far, visited_set_frozenset)
    # Using frozenset for visited so it can be hashed
    initial = (0, [start], frozenset([start]))
    heap = [initial]

    while heap:
        cost, path, visited = heapq.heappop(heap)
        explored += 1

        # Bound check: prune if already worse than best known
        if cost >= best_cost:
            pruned += 1
            trace_log.append({
                'action': 'PRUNE',
                'path': ' → '.join(path),
                'cost': cost,
                'reason': f'Cost {cost} ≥ best {best_cost}'
            })
            continue

        current = path[-1]

        # Log exploration
        if len(trace_log) < 50:  # Cap trace log for performance
            trace_log.append({
                'action': 'EXPLORE',
                'path': ' → '.join(path),
                'cost': cost,
                'reason': f'Expanding node {current}'
            })

        # All nodes visited — try to return to start
        if len(visited) == n:
            return_cost = graph.get(current, {}).get(start, math.inf)
            if return_cost == math.inf:
                continue
            total = cost + return_cost
            if total < best_cost:
                best_cost = total
                best_path = path + [start]
                trace_log.append({
                    'action': 'UPDATE',
                    'path': ' → '.join(best_path),
                    'cost': total,
                    'reason': f'New best tour found! Cost = {total}'
                })
            continue

        # Branch: expand to each unvisited neighbor
        for neighbor, weight in graph.get(current, {}).items():
            if neighbor not in visited:
                new_cost = cost + weight
                # Bound check before pushing — saves heap operations
                if new_cost < best_cost:
                    heapq.heappush(heap, (
                        new_cost,
                        path + [neighbor],
                        visited | {neighbor}
                    ))
                else:
                    pruned += 1
                    if len(trace_log) < 50:
                        trace_log.append({
                            'action': 'PRUNE',
                            'path': ' → '.join(path + [neighbor]),
                            'cost': new_cost,
                            'reason': f'Cost {new_cost} ≥ best {best_cost}'
                        })

    brute_force_paths = math.factorial(max(0, n - 1))

    return {
        'path': best_path,
        'cost': best_cost if best_cost != math.inf else None,
        'pruned_branches': pruned,
        'explored_branches': explored,
        'brute_force_would_check': brute_force_paths,
        'pruning_percentage': round((pruned / max(1, pruned + explored)) * 100, 1),
        'trace_log': trace_log[-15:],  # Last 15 entries for frontend
        'complexity': 'O(n!) worst case, O(n^2 * 2^n) average with pruning'
    }
