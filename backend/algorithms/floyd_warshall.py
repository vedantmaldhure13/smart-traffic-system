import math


def floyd_warshall(graph: dict) -> dict:
    """
    Floyd-Warshall All-Pairs Shortest Path — Dynamic Programming.

    DP Recurrence:
        dist[i][j] = min(dist[i][j], dist[i][k] + dist[k][j])
        for each intermediate vertex k from 0 to V-1.

    This is classic DP: optimal subproblems (shortest path using vertices
    {0..k} is built from shortest path using vertices {0..k-1}).

    Time Complexity:
        Best Case:  O(V^3)  — three nested loops, no early exit possible
        Average:    O(V^3)
        Worst Case: O(V^3)

    Space Complexity: O(V^2) — distance matrix

    Args:
        graph: adjacency dict {'A': {'B': 4}, ...}

    Returns:
        dist: nested dict dist[u][v] = shortest distance (None if unreachable)
    """
    nodes = list(graph.keys())
    n = len(nodes)
    idx = {node: i for i, node in enumerate(nodes)}

    # Initialize distance matrix with infinity
    dist = [[math.inf] * n for _ in range(n)]

    # Distance from node to itself is 0
    for i in range(n):
        dist[i][i] = 0

    # Fill in known edge weights
    for u, neighbors in graph.items():
        for v, weight in neighbors.items():
            dist[idx[u]][idx[v]] = weight

    # Core DP: try every vertex k as intermediate
    for k in range(n):           # O(V)
        for i in range(n):       # O(V)
            for j in range(n):   # O(V) → total O(V^3)
                via_k = dist[i][k] + dist[k][j]
                if via_k < dist[i][j]:
                    dist[i][j] = via_k

    # Convert back to named-node dict for API response
    result = {}
    for i, u in enumerate(nodes):
        result[u] = {}
        for j, v in enumerate(nodes):
            val = dist[i][j]
            result[u][v] = val if val != math.inf else None

    return result
