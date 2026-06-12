import heapq
import math


def dijkstra(graph: dict, source: str) -> tuple:
    """
    Dijkstra's Single Source Shortest Path Algorithm.

    Uses a binary min-heap (priority queue) for efficient minimum extraction.
    REQUIREMENT: All edge weights must be >= 0. Raises ValueError if negative
    weight is detected. Use Bellman-Ford instead for graphs with negative weights.

    Time Complexity:
        Best Case:  O((V + E) log V)  — binary heap, sparse graph
        Average:    O((V + E) log V)
        Worst Case: O(V^2)            — dense graph (adjacency matrix impl.)
                                        Our heap impl. stays O((V+E)logV)

    Space Complexity: O(V)

    Args:
        graph: adjacency dict {'A': {'B': 4, 'C': 2}, ...}
        source: starting node name

    Returns:
        (dist, prev) — distance dict and predecessor dict
    """
    dist = {node: math.inf for node in graph}
    prev = {node: None for node in graph}
    dist[source] = 0
    pq = [(0, source)]  # (distance, node)
    visited = set()

    while pq:
        d, u = heapq.heappop(pq)  # Extract minimum: O(log V)

        if u in visited:
            continue
        visited.add(u)

        for v, weight in graph.get(u, {}).items():
            if weight < 0:
                raise ValueError(
                    f'Dijkstra requires non-negative weights. '
                    f'Edge {u}→{v} has weight {weight}. Use Bellman-Ford instead.'
                )
            new_dist = dist[u] + weight
            if new_dist < dist[v]:  # Relaxation step
                dist[v] = new_dist
                prev[v] = u
                heapq.heappush(pq, (new_dist, v))  # O(log V)

    # Serialize: replace inf with None for JSON
    serializable_dist = {k: (v if v != math.inf else None) for k, v in dist.items()}
    return serializable_dist, prev


def get_path(prev: dict, target: str) -> list:
    """
    Reconstruct shortest path from predecessor map.
    Time Complexity: O(V)
    """
    path = []
    node = target
    while node is not None:
        path.append(node)
        node = prev.get(node)
    path.reverse()
    return path
