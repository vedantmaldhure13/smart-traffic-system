from flask import Flask, request, jsonify
from flask_cors import CORS
from algorithms.greedy import optimize_signals
from algorithms.dijkstra import dijkstra, get_path
from algorithms.floyd_warshall import floyd_warshall
from algorithms.bellman_ford import bellman_ford
from algorithms.branch_and_bound import tsp_branch_bound
from analysis.complexity_timer import run_complexity_benchmark
from models.sample_graphs import get_sample_graph

app = Flask(__name__)
CORS(app)


@app.route('/api/health', methods=['GET'])
def health():
    return jsonify({'status': 'ok', 'message': 'Backend connected'})


@app.route('/api/optimize', methods=['POST'])
def optimize():
    data = request.json
    # Expected: { "vehicle_counts": { "North": 12, "South": 5, "East": 18, "West": 3 } }
    result = optimize_signals(data['vehicle_counts'])
    return jsonify(result)


@app.route('/api/emergency-route', methods=['POST'])
def emergency_route():
    data = request.json
    # Expected: { "graph": {...}, "source": "A", "target": "F", "algo": "dijkstra" }
    graph = data['graph']
    source = data['source']
    target = data['target']
    algo = data.get('algo', 'dijkstra')

    try:
        if algo == 'bellman_ford':
            dist, prev = bellman_ford(graph, source)
        else:
            dist, prev = dijkstra(graph, source)

        path = get_path(prev, target)
        return jsonify({
            'path': path,
            'distance': dist.get(target),
            'algorithm': algo,
            'all_distances': dist
        })
    except ValueError as e:
        return jsonify({'error': str(e)}), 400


@app.route('/api/all-pairs', methods=['POST'])
def all_pairs():
    data = request.json
    # Expected: { "graph": {...} }
    dist_matrix = floyd_warshall(data['graph'])
    return jsonify({'distances': dist_matrix})


@app.route('/api/patrol-route', methods=['POST'])
def patrol_route():
    data = request.json
    # Expected: { "graph": {...}, "start": "A" }
    result = tsp_branch_bound(data['graph'], data['start'])
    return jsonify(result)


@app.route('/api/complexity-data', methods=['GET'])
def complexity_data():
    data = run_complexity_benchmark()
    return jsonify(data)


@app.route('/api/sample-graph', methods=['GET'])
def sample_graph():
    graph_type = request.args.get('type', 'city')
    return jsonify(get_sample_graph(graph_type))


if __name__ == '__main__':
    app.run(debug=True, port=5000)
