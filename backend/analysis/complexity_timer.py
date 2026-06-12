import time
import random
import math
from algorithms.greedy import optimize_signals
from algorithms.dijkstra import dijkstra
from algorithms.floyd_warshall import floyd_warshall
from algorithms.bellman_ford import bellman_ford


def make_random_graph(n: int, max_weight: int = 20) -> dict:
    """Generate a random connected graph with n nodes."""
    nodes = [chr(65 + i) for i in range(min(n, 26))]
    if n > 26:
        nodes = [f'N{i}' for i in range(n)]
    graph = {node: {} for node in nodes}
    # Ensure connectivity: chain
    for i in range(len(nodes) - 1):
        w = random.randint(1, max_weight)
        graph[nodes[i]][nodes[i + 1]] = w
        graph[nodes[i + 1]][nodes[i]] = w
    # Add random extra edges
    for i, u in enumerate(nodes):
        for j, v in enumerate(nodes):
            if i != j and random.random() < 0.4:
                graph[u][v] = random.randint(1, max_weight)
    return graph


def time_function(fn, args, runs=5) -> float:
    """Run function `runs` times and return average time in milliseconds."""
    times = []
    for _ in range(runs):
        start = time.perf_counter()
        try:
            fn(*args)
        except Exception:
            pass
        elapsed = (time.perf_counter() - start) * 1000
        times.append(elapsed)
    return round(sum(times) / len(times), 4)


def run_complexity_benchmark() -> dict:
    """
    Run all algorithms at increasing input sizes.
    Returns timing data for frontend chart rendering.
    """
    sizes = [5, 8, 10, 15, 20, 25, 30]
    results = {
        'greedy': [],
        'dijkstra': [],
        'floyd_warshall': [],
        'bellman_ford': [],
        'sizes': sizes
    }

    for n in sizes:
        graph = make_random_graph(n)
        source = list(graph.keys())[0]
        vehicle_counts = {f'Road{i}': random.randint(1, 30) for i in range(n)}

        results['greedy'].append({
            'n': n,
            'time_ms': time_function(optimize_signals, [vehicle_counts])
        })
        results['dijkstra'].append({
            'n': n,
            'time_ms': time_function(dijkstra, [graph, source])
        })
        results['floyd_warshall'].append({
            'n': n,
            'time_ms': time_function(floyd_warshall, [graph])
        })
        results['bellman_ford'].append({
            'n': n,
            'time_ms': time_function(bellman_ford, [graph, source])
        })

    return results
