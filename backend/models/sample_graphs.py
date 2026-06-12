def get_sample_graph(graph_type: str = 'city') -> dict:
    """
    Returns sample graphs for demo and testing.
    The 'city' graph is used for Emergency Panel and Patrol Panel.
    The 'negative' graph has negative weights to demo Bellman-Ford vs Dijkstra's.
    """

    graphs = {
        'city': {
            # 8-node city road network (weights = travel time in seconds)
            'A': {'B': 4, 'C': 2},
            'B': {'A': 4, 'D': 5, 'E': 11},
            'C': {'A': 2, 'D': 8, 'F': 10},
            'D': {'B': 5, 'C': 8, 'E': 2, 'G': 3},
            'E': {'B': 11, 'D': 2, 'H': 4},
            'F': {'C': 10, 'G': 6, 'H': 3},
            'G': {'D': 3, 'F': 6, 'H': 7},
            'H': {'E': 4, 'F': 3, 'G': 7},
        },
        'negative': {
            # Same city with a bus-lane bonus on F→G (negative = incentive)
            'A': {'B': 4, 'C': 2},
            'B': {'A': 4, 'D': 5, 'E': 11},
            'C': {'A': 2, 'D': 8, 'F': 10},
            'D': {'B': 5, 'C': 8, 'E': 2, 'G': 3},
            'E': {'B': 11, 'D': 2, 'H': 4},
            'F': {'C': 10, 'G': -2, 'H': 3},  # Bus lane discount on F→G
            'G': {'D': 3, 'F': 6, 'H': 7},
            'H': {'E': 4, 'F': 3, 'G': 7},
        },
        'small': {
            # 5-node graph for patrol / B&B demo (small enough to trace)
            'A': {'B': 10, 'C': 15, 'D': 20},
            'B': {'A': 10, 'C': 35, 'D': 25},
            'C': {'A': 15, 'B': 35, 'D': 30},
            'D': {'A': 20, 'B': 25, 'C': 30},
        }
    }

    # Return with node positions for frontend graph rendering
    positions = {
        'city': {
            'A': {'x': 100, 'y': 200},
            'B': {'x': 250, 'y': 100},
            'C': {'x': 250, 'y': 300},
            'D': {'x': 400, 'y': 200},
            'E': {'x': 550, 'y': 100},
            'F': {'x': 400, 'y': 350},
            'G': {'x': 550, 'y': 300},
            'H': {'x': 650, 'y': 200},
        },
        'negative': {
            'A': {'x': 100, 'y': 200},
            'B': {'x': 250, 'y': 100},
            'C': {'x': 250, 'y': 300},
            'D': {'x': 400, 'y': 200},
            'E': {'x': 550, 'y': 100},
            'F': {'x': 400, 'y': 350},
            'G': {'x': 550, 'y': 300},
            'H': {'x': 650, 'y': 200},
        },
        'small': {
            'A': {'x': 200, 'y': 80},
            'B': {'x': 80, 'y': 280},
            'C': {'x': 320, 'y': 280},
            'D': {'x': 200, 'y': 420},
        }
    }

    # Node labels for display
    labels = {
        'city': {
            'A': 'Central Precinct',
            'B': 'North Station',
            'C': 'South Market',
            'D': 'City Hub',
            'E': 'East Terminal',
            'F': 'West Plaza',
            'G': 'Tech Park',
            'H': 'Emergency Ward',
        },
        'negative': {
            'A': 'Central Precinct',
            'B': 'North Station',
            'C': 'South Market',
            'D': 'City Hub',
            'E': 'East Terminal',
            'F': 'West Plaza',
            'G': 'Tech Park',
            'H': 'Emergency Ward',
        },
        'small': {
            'A': 'HQ Station',
            'B': 'Market Square',
            'C': 'Residential Zone',
            'D': 'Industrial Area',
        }
    }

    graph = graphs.get(graph_type, graphs['city'])
    pos = positions.get(graph_type, positions['city'])
    lbl = labels.get(graph_type, labels['city'])
    return {'graph': graph, 'positions': pos, 'labels': lbl, 'type': graph_type}
