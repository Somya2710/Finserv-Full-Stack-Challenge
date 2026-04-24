import React, { useState } from 'react';
import axios from 'axios';
import { useStore } from './components/store/useStore';

function App() {
  const [input, setInput] = useState('');
  const { response, loading, error, setResponse, setError, startLoading } = useStore();

  const handleSubmit = async () => {
    if (!input.trim()) return;
    startLoading();
    try {
      // Clean input: remove brackets/quotes and split [cite: 39]
      const dataArray = input.replace(/[[\]"]/g, '').split(',').map(s => s.trim());
      // UPDATE THIS URL AFTER DEPLOYING BACKEND [cite: 137]
        const res = await axios.post('https://finserv-backend.vercel.app/bfhl', { data: dataArray }); setResponse(res.data);
    } catch (err) {
      setError("Failed to reach API. Is the backend running on port 8080?"); // [cite: 123]
    }
  };

  return (
    <div style={{ padding: '40px', maxWidth: '900px', margin: 'auto', fontFamily: 'system-ui' }}>
      <h1>SRM Full Stack Challenge</h1>
      <textarea 
        style={{ width: '100%', height: '100px', padding: '10px', borderRadius: '8px' }}
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder='Enter nodes like: "A->B", "B->C"'
      />
      <button 
        onClick={handleSubmit} 
        disabled={loading}
        style={{ marginTop: '10px', padding: '12px 24px', cursor: 'pointer', background: '#007bff', color: '#fff', border: 'none', borderRadius: '5px' }}
      >
        {loading ? 'Processing...' : 'Submit Nodes'}
      </button>

      {error && <p style={{ color: 'red' }}>{error}</p>}

      {response && (
        <div style={{ marginTop: '30px' }}>
          <div style={{ background: '#f8f9fa', padding: '20px', borderRadius: '10px', marginBottom: '20px' }}>
            <h2>Summary</h2>
            <p><strong>Total Trees:</strong> {response.summary.total_trees}</p>
            <p><strong>Total Cycles:</strong> {response.summary.total_cycles}</p>
            <p><strong>Largest Tree Root:</strong> {response.summary.largest_tree_root}</p>
          </div>

          <h2>Hierarchies</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '15px' }}>
            {response.hierarchies.map((h, i) => (
              <div key={i} style={{ border: '1px solid #ddd', padding: '15px', borderRadius: '8px', background: '#fff' }}>
                <h3 style={{ margin: '0 0 10px 0' }}>Root: {h.root}</h3>
                {h.has_cycle ? (
                  <span style={{ color: 'red', fontWeight: 'bold' }}>⚠️ Cycle Detected</span>
                ) : (
                  <>
                    <pre style={{ background: '#eee', padding: '10px', borderRadius: '5px', overflow: 'auto' }}>
                      {JSON.stringify(h.tree, null, 2)}
                    </pre>
                    <p><strong>Depth:</strong> {h.depth}</p>
                  </>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default App;