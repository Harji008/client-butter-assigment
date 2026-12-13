import { useState } from 'react';
import './App.css';

interface StatesResponse {
  stateName?: string[];
  message?: string;
}

function App() {
  const [searchTerm, setSearchTerm] = useState('');
  const [statesList, setStatesList] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async (searchField: string) => {
    setSearchTerm(searchField);
    if (searchField.length > 0) {
      await getStates(searchField);
    } else {
      setStatesList([]);
      setError(null);
    }
  };

  const getStates = async (searchField: string) => {
    try {
      const response = await fetch(`http://localhost:4000/states/${searchField}`);
      const data: StatesResponse = await response.json();
      if (!data.stateName?.length) {
        setStatesList([]);
        setError(data.message ?? null);
      } else {
        const filteredStates = data.stateName.slice(0, 7);
        setStatesList(filteredStates);
        setError(null);
      }
    } catch (error) {
      console.error('Error fetching states:', error);
      setError('Error fetching states');
    }
  };

  return (
    <div className="state-search">
      <input
        type="text"
        aria-label="Search US State"
        placeholder="Search US State"
        value={searchTerm}
        onChange={(e) => handleSearch(e.target.value.trim())}
      />
      {statesList.length > 0 && (
        <select aria-label="Matching states">
          {statesList.map((state, index) => (
            <option key={index} value={state}>{state}</option>
          ))}
        </select>
      )}
      {error && <div className="error">{error}</div>}
    </div>
  );
}

export default App;
