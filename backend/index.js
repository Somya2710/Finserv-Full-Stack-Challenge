const express = require('express');
const cors = require('cors');
const app = express();

app.use(express.json());
app.use(cors()); // Mandatory for evaluator access [cite: 129]

const VALID_NODE_REGEX = /^[A-Z]->[A-Z]$/;

app.post('/bfhl', (req, res) => {
    const { data } = req.body;
    if (!Array.isArray(data)) return res.status(400).json({ is_success: false });

    // UPDATE THESE WITH YOUR ACTUAL DETAILS [cite: 34, 35]
    const user_id = "somya_gupta_24042026"; 
    const email_id = "somya.gupta@college.edu";
    const college_roll_number = "21CSXXXX";

    const invalidEntries = [];
    const duplicateEdges = [];
    const validEdges = [];
    const seenEdges = new Set();
    const childToParent = {}; 

    // 1. Validation & Duplicate Check [cite: 36, 40]
    data.forEach(item => {
        const trimmed = item.trim();
        if (!VALID_NODE_REGEX.test(trimmed) || trimmed[0] === trimmed[3]) {
            invalidEntries.push(item);
            return;
        }
        if (seenEdges.has(trimmed)) {
            if (!duplicateEdges.includes(trimmed)) duplicateEdges.push(trimmed);
            return;
        }
        
        const [p, c] = trimmed.split('->');
        if (!childToParent[c]) { // First parent wins rule [cite: 51]
            childToParent[c] = p;
            validEdges.push({ p, c });
            seenEdges.add(trimmed);
        }
    });

    // 2. Build Adjacency List
    const adj = {};
    const nodes = new Set();
    validEdges.forEach(({p, c}) => {
        if (!adj[p]) adj[p] = [];
        adj[p].push(c);
        nodes.add(p);
        nodes.add(c);
    });

    // 3. Find Independent Groups [cite: 46]
    const findGroups = () => {
        const visited = new Set();
        const groups = [];
        nodes.forEach(node => {
            if (!visited.has(node)) {
                const group = [];
                const queue = [node];
                visited.add(node);
                while(queue.length) {
                    const curr = queue.shift();
                    group.push(curr);
                    nodes.forEach(n => {
                        if (!visited.has(n) && ( (adj[curr]?.includes(n)) || (adj[n]?.includes(curr)) )) {
                            visited.add(n);
                            queue.push(n);
                        }
                    });
                }
                groups.push(group);
            }
        });
        return groups;
    };

    const processGroup = (group) => {
        let roots = group.filter(n => !childToParent[n]);
        let root = roots.length > 0 ? roots.sort()[0] : group.sort()[0]; // [cite: 47, 50]
        
        let hasCycle = false;
        const visited = new Set();
        const recStack = new Set();

        const checkCycle = (n) => {
            visited.add(n);
            recStack.add(n);
            for (let neighbor of (adj[n] || [])) {
                if (!visited.has(neighbor)) {
                    if (checkCycle(neighbor)) return true;
                } else if (recStack.has(neighbor)) return true;
            }
            recStack.delete(n);
            return false;
        };

        hasCycle = roots.length === 0 || checkCycle(root);

        if (hasCycle) return { root, tree: {}, has_cycle: true }; // [cite: 54]

        const buildNested = (n) => {
            const tree = {};
            (adj[n] || []).forEach(child => { tree[child] = buildNested(child); });
            return tree;
        };

        const getDepth = (n) => {
            const children = adj[n] || [];
            return children.length === 0 ? 1 : 1 + Math.max(...children.map(getDepth));
        };

        return { root, tree: buildNested(root), depth: getDepth(root) }; // [cite: 58]
    };

    const hierarchies = findGroups().map(processGroup);
    const validTrees = hierarchies.filter(h => !h.has_cycle);
    const largestTree = [...validTrees].sort((a, b) => b.depth - a.depth || a.root.localeCompare(b.root))[0]; // [cite: 62]

    res.json({
        user_id, email_id, college_roll_number,
        hierarchies,
        invalid_entries: invalidEntries,
        duplicate_edges: duplicateEdges,
        summary: {
            total_trees: validTrees.length, // [cite: 63]
            total_cycles: hierarchies.length - validTrees.length,
            largest_tree_root: largestTree ? largestTree.root : ""
        }
    });
});

const PORT = process.env.PORT || 8080; // Port 8080 to avoid AirPlay conflicts on Mac
app.listen(PORT, () => console.log(`Server running on ${PORT}`));