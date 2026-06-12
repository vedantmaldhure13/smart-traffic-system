import math


def bellman_ford(graph: dict, source: str) -> tuple:
    """
    Bellman-Ford Single Source Shortest Path.

    Unlike Dijkstra's, handles negative edge weights correctly.
    Also detects negative cycles (raises ValueError if found).

    Key difference from Dijkstra's:
        - Dijkstra's assumes once a node is settled, distance is final.
        - Bellman-Ford relaxes ALL edges V-1 times — never settles early.
        - Cost: O(V*E) vs Dijkstra's O((V+E)logV).
        - Benefit: works with negative weights.

    Time Complexity:
        Best Case:  O(E)      — if source reaches all nodes in first pass (early exit)
        Average:    O(V * E)
        Worst Case: O(V * E)  — V-1 full relaxation passes needed

    Space Complexity: O(V)

    Args:
        graph: adjacency dict (may contain negative weights)
        source: starting node name

    Returns:
        (dist, prev) — distance dict and predecessor dict
    """
    dist = {node: math.inf for node in graph}
    prev = {node: None for node in graph}
    dist[source] = 0

    # Flatten graph into edge list
    edges = [
        (u, v, w)
        for u, neighbors in graph.items()
        for v, w in neighbors.items()
    ]

    V = len(graph)

    # Relax all edges V-1 times
    for iteration in range(V - 1):  # O(V)
        updated = False
        for u, v, w in edges:       # O(E)
            if dist[u] != math.inf and dist[u] + w < dist[v]:
                dist[v] = dist[u] + w
                prev[v] = u
                updated = True
        if not updated:
            break  # Early exit — best case O(E)

    # Check for negative cycles (V-th relaxation pass)
    for u, v, w in edges:
        if dist[u] != math.inf and dist[u] + w < dist[v]:
            raise ValueError('Graph contains a negative cycle — no solution exists.')

    serializable_dist = {k: (v if v != math.inf else None) for k, v in dist.items()}
    return serializable_dist, prev
